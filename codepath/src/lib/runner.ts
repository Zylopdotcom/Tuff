// Runs learner code inside the browser, isolated from the app.
// - JavaScript: a Web Worker that can be stopped if it loops forever.
// - Python: Pyodide (CPython compiled to WebAssembly) in its own Web Worker, kept warm between runs.
// - HTML, and JavaScript that uses the page: a sandboxed iframe preview (see HtmlPreview).

export type OutputLine = { stream: 'out' | 'err'; text: string }
export type RunResult = {
  lines: OutputLine[]
  error?: { message: string; line?: number }
  images: string[] // base64 PNGs (Matplotlib figures)
  timedOut: boolean
  durationMs: number
}

export type RunnableLanguage = 'javascript' | 'python' | 'html'

const PYODIDE_VERSION = '314.0.7'
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`
const JS_TIMEOUT_MS = 5000
const PY_RUN_TIMEOUT_MS = 10000
const PY_LOAD_TIMEOUT_MS = 90000
const MAX_LINES = 500
const MAX_LINE_CHARS = 2000

// Code that touches the page has to run in the preview frame, not in a worker.
export function usesPage(code: string) {
  return /\b(document|window|alert)\s*[.(]/.test(code)
}

export function runnableLanguage(editorLang: string): RunnableLanguage | null {
  return editorLang === 'javascript' || editorLang === 'python' || editorLang === 'html' ? editorLang : null
}

// ---------- JavaScript worker ----------

const JS_WORKER = `
const fmt = v => {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v, (k, x) => typeof x === 'bigint' ? x.toString() + 'n' : x) ?? String(v); } catch { return String(v); }
};
const send = (stream, args) => self.postMessage({ type: 'out', stream, text: args.map(fmt).join(' ') });
console.log = console.info = console.debug = (...a) => send('out', a);
console.warn = console.error = (...a) => send('err', a);
const lineOf = err => {
  const m = String(err && err.stack || '').match(/<anonymous>:(\\d+):\\d+/);
  return m ? Number(m[1]) - 2 : undefined; // new Function() adds two lines before the user's code
};
self.addEventListener('unhandledrejection', e => {
  self.postMessage({ type: 'error', message: String(e.reason && e.reason.message || e.reason), line: lineOf(e.reason) });
});
self.onmessage = e => {
  try {
    new Function(e.data.code)();
    setTimeout(() => self.postMessage({ type: 'done' }), 200); // let short timers finish printing
  } catch (err) {
    self.postMessage({ type: 'error', message: (err && err.name ? err.name + ': ' : '') + (err && err.message || String(err)), line: lineOf(err) });
  }
};`

function collect(worker: Worker, timeoutMs: number, start: number): Promise<RunResult> {
  return new Promise(resolve => {
    const result: RunResult = { lines: [], images: [], timedOut: false, durationMs: 0 }
    const finish = () => {
      clearTimeout(timer)
      worker.onmessage = null
      result.durationMs = Math.round(performance.now() - start)
      resolve(result)
    }
    const timer = setTimeout(() => {
      worker.terminate()
      result.timedOut = true
      result.error = { message: `Stopped after ${timeoutMs / 1000} seconds. Is there a loop that never ends?` }
      finish()
    }, timeoutMs)
    worker.onmessage = (e: MessageEvent) => {
      const m = e.data
      if (m.type === 'out' && result.lines.length < MAX_LINES) {
        result.lines.push({ stream: m.stream, text: String(m.text).slice(0, MAX_LINE_CHARS) })
        if (result.lines.length === MAX_LINES) result.lines.push({ stream: 'err', text: `[ output cut at ${MAX_LINES} lines ]` })
      } else if (m.type === 'image') {
        result.images.push(m.data)
      } else if (m.type === 'error') {
        result.error = { message: m.message, line: m.line }
        finish()
      } else if (m.type === 'done') {
        finish()
      }
    }
  })
}

export async function runJavaScript(code: string): Promise<RunResult> {
  const url = URL.createObjectURL(new Blob([JS_WORKER], { type: 'text/javascript' }))
  const worker = new Worker(url)
  setTimeout(() => URL.revokeObjectURL(url), 60000) // the worker may still be loading its script
  const start = performance.now()
  worker.postMessage({ code })
  const result = await collect(worker, JS_TIMEOUT_MS, start)
  worker.terminate()
  return result
}

// ---------- Python worker (Pyodide) ----------

// A module worker loads Pyodide with import(); this is Pyodide's documented approach for module
// workers and avoids importScripts, which failed to load it in some environments during testing.
const PY_WORKER = `
let pyodide = null;
const ready = (async () => {
  const { loadPyodide } = await import('${PYODIDE_URL}pyodide.mjs');
  pyodide = await loadPyodide({ indexURL: '${PYODIDE_URL}' });
  pyodide.setStdout({ batched: t => self.postMessage({ type: 'out', stream: 'out', text: t }) });
  pyodide.setStderr({ batched: t => self.postMessage({ type: 'out', stream: 'err', text: t }) });
  pyodide.setStdin({ stdin: () => null }); // input() raises EOFError; explained below
  self.postMessage({ type: 'ready' });
})().catch(err => self.postMessage({ type: 'load-error', message: String(err && err.message || err) }));

const FIGURES = \`
import sys, io, base64
_imgs = []
if 'matplotlib.pyplot' in sys.modules:
    import matplotlib.pyplot as _plt
    for _n in _plt.get_fignums():
        _buf = io.BytesIO()
        _plt.figure(_n).savefig(_buf, format='png', bbox_inches='tight')
        _imgs.append(base64.b64encode(_buf.getvalue()).decode())
    _plt.close('all')
_imgs
\`;

self.onmessage = async e => {
  await ready;
  if (!pyodide) return;
  try {
    await pyodide.loadPackagesFromImports(e.data.code);
    pyodide.runPython("import os; os.environ['MPLBACKEND'] = 'Agg'");
    await pyodide.runPythonAsync(e.data.code);
    const imgs = pyodide.runPython(FIGURES).toJs();
    for (const data of imgs) self.postMessage({ type: 'image', data });
    self.postMessage({ type: 'done' });
  } catch (err) {
    const text = String(err && err.message || err);
    const lines = text.trim().split('\\n');
    let message = lines[lines.length - 1];
    if (/EOFError/.test(message)) message += ' (input() cannot read from the keyboard here. Store the values in variables instead.)';
    const m = text.match(/File "<exec>", line (\\d+)/g);
    const line = m ? Number(m[m.length - 1].match(/\\d+/)[0]) : undefined;
    self.postMessage({ type: 'error', message, line });
  }
};`

let pyWorker: Worker | null = null
let pyReady: Promise<void> | null = null

function startPython(onStatus?: (s: string) => void) {
  const url = URL.createObjectURL(new Blob([PY_WORKER], { type: 'text/javascript' }))
  pyWorker = new Worker(url, { type: 'module' })
  setTimeout(() => URL.revokeObjectURL(url), 60000) // the worker may still be loading its script
  const worker = pyWorker
  onStatus?.('Loading Python (first run only, a few seconds)...')
  pyReady = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Python took too long to load. Check your connection and try again.')), PY_LOAD_TIMEOUT_MS)
    worker.onmessage = (e: MessageEvent) => {
      if (e.data.type === 'ready') { clearTimeout(timer); resolve() }
      if (e.data.type === 'load-error') { clearTimeout(timer); reject(new Error(`Python could not load: ${e.data.message}`)) }
    }
    // A failed download of Pyodide itself surfaces as a worker error, not a message: fail at once
    // instead of waiting for the load timeout.
    worker.onerror = (e: ErrorEvent) => {
      e.preventDefault()
      clearTimeout(timer)
      reject(new Error('Python could not be downloaded. Check your internet connection (some school or work networks block it) and try again.'))
    }
  })
  pyReady.catch(() => { pyWorker?.terminate(); pyWorker = null; pyReady = null })
}

export async function runPython(code: string, onStatus?: (s: string) => void): Promise<RunResult> {
  if (!pyWorker || !pyReady) startPython(onStatus)
  try {
    await pyReady
  } catch (err) {
    return { lines: [], images: [], timedOut: false, durationMs: 0, error: { message: (err as Error).message } }
  }
  onStatus?.('Running...')
  const worker = pyWorker!
  const start = performance.now()
  worker.postMessage({ code })
  // Package downloads (e.g. numpy on first import) count against the run time, so allow extra.
  const timeout = /\bimport\b/.test(code) ? PY_RUN_TIMEOUT_MS * 3 : PY_RUN_TIMEOUT_MS
  const result = await collect(worker, timeout, start)
  if (result.timedOut) { pyWorker = null; pyReady = null } // the stopped worker cannot be reused
  return result
}

// ---------- HTML preview (sandboxed iframe) ----------

// Built from parts so a literal closing script tag never appears in this file's source.
const SCRIPT_END = '</' + 'script>'

// Forwards console output and errors from the sandboxed frame to the app.
const CONSOLE_BRIDGE = `<script>
(function () {
  var send = function (stream, args) {
    parent.postMessage({ __codepath: true, type: 'out', stream: stream, text: Array.prototype.map.call(args, function (v) {
      if (typeof v === 'string') return v; try { return JSON.stringify(v); } catch (e) { return String(v); } }).join(' ') }, '*');
  };
  console.log = console.info = function () { send('out', arguments); };
  console.warn = console.error = function () { send('err', arguments); };
  window.onerror = function (msg, src, line) { parent.postMessage({ __codepath: true, type: 'error', message: String(msg), line: line }, '*'); };
})();
${SCRIPT_END}`

export function previewDocument(code: string, editorLang: string) {
  if (editorLang === 'html') {
    return /<head[^>]*>/i.test(code) ? code.replace(/<head[^>]*>/i, m => m + CONSOLE_BRIDGE) : CONSOLE_BRIDGE + code
  }
  // JavaScript that uses the page: run it in an empty page the learner's code can fill.
  return `<!doctype html><html><head>${CONSOLE_BRIDGE}</head><body><script>\n${code.replace(/<\/script/gi, '<\\/script')}\n${SCRIPT_END}</body></html>`
}
