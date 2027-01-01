// Runs learner code inside the browser, isolated from the app.
// - JavaScript: a Web Worker that can be stopped if it loops forever.
// - Python: Pyodide (CPython compiled to WebAssembly) in its own Web Worker, kept warm between runs.
// - HTML, React, and JavaScript that uses the page: a sandboxed iframe (see RunPanel).
import { clip } from './text'

export type OutputLine = { stream: 'out' | 'err'; text: string }
export type RunResult = {
  lines: OutputLine[]
  error?: { message: string; line?: number }
  images: string[] // base64 PNGs (Matplotlib figures)
  timedOut: boolean
  durationMs: number
}

export type RunnableLanguage = 'javascript' | 'python' | 'html' | 'react'

const PYODIDE_VERSION = '314.0.7'
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`
const JS_TIMEOUT_MS = 5000
const PY_TIMEOUT_MS = 15_000
const PY_LOAD_TIMEOUT_MS = 90_000 // Python itself
const PY_PACKAGES_TIMEOUT_MS = 180_000 // packages such as pandas, on their first import
export const MAX_LINES = 500
export const MAX_LINE_CHARS = 2000

// Code that touches the page has to run in the preview frame, not in a worker.
export const usesPage = (code: string) => /\b(document|window|alert|prompt|confirm)\s*[.(]/.test(code)

export function runnableLanguage(lang: string): RunnableLanguage | null {
  return lang === 'javascript' || lang === 'python' || lang === 'html' || lang === 'react' ? lang : null
}

export type Run = { result: RunResult; code: string }

// What happened when exactly this code was run, for the AI that checks it.
export function describeRun(run: Run | null, code: string) {
  if (!run || run.code !== code) return 'The code was not run before submitting.\n'
  const printed = run.result.lines.map(l => l.text).join('\n') || '(no output)'
  return `When run in the browser, it printed:\n\`\`\`\n${clip(printed, 1500)}\n\`\`\`\n${
    run.result.images.length ? `It drew ${run.result.images.length} chart(s).\n` : ''}${
    run.result.error ? `It stopped with this error: ${run.result.error.message}\n` : 'It ran without errors.\n'}`
}

// ---------- JavaScript worker ----------

const JS_WORKER = `
const fmt = v => {
  if (typeof v === 'string') return v;
  if (v instanceof Error) return v.name + ': ' + v.message;
  if (typeof v === 'function') return '[function ' + (v.name || 'anonymous') + ']';
  try { return JSON.stringify(v, (k, x) => typeof x === 'bigint' ? x.toString() + 'n' : x) ?? String(v); } catch { return String(v); }
};
const send = (stream, args) => self.postMessage({ type: 'out', stream, text: args.map(fmt).join(' ') });
console.log = console.info = console.debug = console.table = (...a) => send('out', a);
console.warn = console.error = (...a) => send('err', a);
const lineOf = err => {
  const m = String(err && err.stack || '').match(/<anonymous>:(\\d+):\\d+/);
  return m ? Number(m[1]) - 2 : undefined; // the Function constructor adds two lines before the user's code
};
const fail = err => {
  let message = (err && err.name ? err.name + ': ' : '') + (err && err.message || String(err));
  if (/import statement|require is not defined/.test(message)) message += '. Packages work in a project on your computer, not in this editor.';
  self.postMessage({ type: 'error', message, line: lineOf(err) });
};

// The run is over when the code has finished and no timer or download is still waiting.
const later = self.setTimeout.bind(self), cancel = self.clearTimeout.bind(self);
const waiting = new Set();
let ran = false;
const settle = () => later(() => { if (ran && !waiting.size) self.postMessage({ type: 'done' }); }, 30);
self.setTimeout = (f, ms, ...args) => {
  const id = later(() => { waiting.delete(id); try { f(...args); } catch (e) { fail(e); } settle(); }, ms);
  waiting.add(id);
  return id;
};
self.clearTimeout = id => { cancel(id); waiting.delete(id); settle(); };
const every = self.setInterval.bind(self), stopEvery = self.clearInterval.bind(self);
self.setInterval = (f, ms, ...args) => { const id = every(() => { try { f(...args); } catch (e) { fail(e); } }, ms); waiting.add(id); return id; };
self.clearInterval = id => { stopEvery(id); waiting.delete(id); settle(); };
const load = self.fetch.bind(self);
self.fetch = (...args) => {
  const token = {};
  waiting.add(token);
  return load(...args).finally(() => later(() => { waiting.delete(token); settle(); }, 50));
};

self.addEventListener('unhandledrejection', e => fail(e.reason));
const AsyncFunction = (async () => {}).constructor;
self.onmessage = async e => {
  try {
    await new AsyncFunction(e.data.code)();
    ran = true;
    self.postMessage({ type: 'ran' });
    settle();
  } catch (err) { fail(err); }
};`

type Limits = { run: number; setup?: number }

// Gathers what a worker sends until it is done, fails, or runs too long.
function collect(worker: Worker, limits: Limits, onStatus?: (s: string) => void): Promise<RunResult> {
  return new Promise(resolve => {
    const result: RunResult = { lines: [], images: [], timedOut: false, durationMs: 0 }
    let start = performance.now()
    let finished = false // the code itself is done; only timers are left
    const finish = () => {
      clearTimeout(timer)
      worker.onmessage = null
      result.durationMs = Math.round(performance.now() - start)
      resolve(result)
    }
    const stop = (message: string) => () => {
      worker.terminate()
      result.timedOut = !finished
      if (!finished) result.error = { message }
      finish()
    }
    const endless = stop(`Stopped after ${limits.run / 1000} seconds. Is there a loop that never ends?`)
    let timer = limits.setup
      ? setTimeout(stop('The packages took too long to download. Check your connection and run it again.'), limits.setup)
      : setTimeout(endless, limits.run)
    worker.onmessage = (e: MessageEvent) => {
      const m = e.data
      if (m.type === 'out' && result.lines.length < MAX_LINES) {
        result.lines.push({ stream: m.stream, text: String(m.text).slice(0, MAX_LINE_CHARS) })
        if (result.lines.length === MAX_LINES) result.lines.push({ stream: 'err', text: `[ output cut at ${MAX_LINES} lines ]` })
      } else if (m.type === 'image') {
        result.images.push(m.data)
      } else if (m.type === 'status') {
        onStatus?.(m.text)
      } else if (m.type === 'start') { // setup is over, the code starts now
        onStatus?.('Running...')
        clearTimeout(timer)
        start = performance.now()
        timer = setTimeout(endless, limits.run)
      } else if (m.type === 'ran') {
        finished = true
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
  setTimeout(() => URL.revokeObjectURL(url), 60_000) // the worker may still be loading its script
  worker.postMessage({ code })
  const result = await collect(worker, { run: JS_TIMEOUT_MS })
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

// Downloads the packages the code imports (numpy, pandas...).
const load = code => pyodide.loadPackagesFromImports(code, { messageCallback: text => {
  const m = text.match(/^Loading (.+)/);
  if (m) self.postMessage({ type: 'status', text: 'Downloading ' + m[1].split(', ').slice(0, 2).join(', ') + '...' });
}, errorCallback: () => {} });

self.onmessage = async e => {
  await ready;
  if (!pyodide) return;
  if (e.data.load) { await load(e.data.load).catch(() => {}); return; }
  try {
    await load(e.data.code);
    self.postMessage({ type: 'start' });
    pyodide.runPython("import os; os.environ['MPLBACKEND'] = 'Agg'");
    // Every run starts with empty variables, as a real script does.
    const globals = pyodide.toPy({ __name__: '__main__' });
    try { await pyodide.runPythonAsync(e.data.code, { globals }); } finally { globals.destroy(); }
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

function startPython() {
  const url = URL.createObjectURL(new Blob([PY_WORKER], { type: 'text/javascript' }))
  const worker = new Worker(url, { type: 'module' })
  pyWorker = worker
  setTimeout(() => URL.revokeObjectURL(url), 60_000) // the worker may still be loading its script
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
  pyReady.catch(() => { worker.terminate(); if (pyWorker === worker) { pyWorker = null; pyReady = null } })
}

// Starts Python, and the packages the code will need, before RUN is pressed. Not on phones or slow
// or metered connections: Python is a 6 MB download the person may not use.
export function preloadPython(code = '') {
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (net?.saveData || /2g|3g/.test(net?.effectiveType ?? '') || matchMedia('(pointer: coarse)').matches) return
  if (!pyWorker) startPython()
  if (/\bimport\b/.test(code)) pyWorker!.postMessage({ load: code })
}

export async function runPython(code: string, onStatus?: (s: string) => void): Promise<RunResult> {
  if (!pyWorker || !pyReady) startPython()
  onStatus?.('Loading Python (first run only, a few seconds)...')
  try {
    await pyReady
  } catch (err) {
    return { lines: [], images: [], timedOut: false, durationMs: 0, error: { message: (err as Error).message } }
  }
  const worker = pyWorker!
  onStatus?.('Running...')
  worker.postMessage({ code })
  const result = await collect(worker, { run: PY_TIMEOUT_MS, setup: PY_PACKAGES_TIMEOUT_MS }, onStatus)
  if (result.timedOut) { pyWorker = null; pyReady = null } // the stopped worker cannot be reused
  return result
}

// ---------- Preview documents (sandboxed iframe) ----------

// Built from parts so a literal closing script tag never appears in this file's source.
const SCRIPT_END = '</' + 'script>'
const safe = (json: string) => json.replace(/</g, '\\u003c')

// Forwards console output and errors from the sandboxed frame to the app.
const CONSOLE_BRIDGE = `<script>
(function () {
  var post = function (m) { m.__codepath = true; parent.postMessage(m, '*'); };
  var send = function (stream, args) {
    post({ type: 'out', stream: stream, text: Array.prototype.map.call(args, function (v) {
      if (typeof v === 'string') return v; if (v instanceof Error) return v.name + ': ' + v.message;
      try { return JSON.stringify(v); } catch (e) { return String(v); } }).join(' ') });
  };
  console.log = console.info = console.debug = function () { send('out', arguments); };
  console.warn = console.error = function () { send('err', arguments); };
  window.onerror = function (msg, src, line) { post({ type: 'error', message: String(msg), line: src ? undefined : line }); };
  window.addEventListener('unhandledrejection', function (e) { post({ type: 'error', message: String(e.reason && e.reason.message || e.reason) }); });
  // Links open in a new tab; the preview holds one page, so links to other files can't work.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'), to = a && a.getAttribute('href');
    if (!a || to.charAt(0) === '#') return;
    if (/^(https?:|mailto:)/.test(to)) a.target = '_blank';
    else { e.preventDefault(); console.warn('The preview has only this page, so "' + to + '" cannot open here.'); }
  }, true);
  window.__ready = function () { setTimeout(function () { post({ type: 'ready' }); }, 300); };
})();
${SCRIPT_END}`
const WHEN_LOADED = `<script>window.addEventListener('load', window.__ready)${SCRIPT_END}`

const CDN = 'https://cdn.jsdelivr.net/npm/'

// React code: compiled inside the frame, then App (or the last component written) is shown.
function reactDocument(code: string) {
  const names = [...new Set([...code.matchAll(/^[ \t]*(?:export[ \t]+(?:default[ \t]+)?)?(?:async[ \t]+)?(?:function|class|const|let|var)[ \t]+([A-Z]\w*)/gm)].map(m => m[1]))]
  return `<!doctype html><html><head><meta charset="utf-8">${CONSOLE_BRIDGE}</head><body style="font-family:system-ui,sans-serif"><div id="root"></div>
<script type="module">
const fail = (message, line) => parent.postMessage({ __codepath: true, type: 'error', message, line }, '*');
let js, React, client;
try {
  const [compiler, r, c] = await Promise.all(['sucrase@3.35.1', 'react@19.2.6', 'react-dom@19.2.6/client'].map(p => import('${CDN}' + p + '/+esm')));
  React = r; client = c;
  try { js = compiler.transform(${safe(JSON.stringify(code))}, { transforms: ['jsx', 'imports'], production: true }).code; }
  catch (e) { const at = e.loc || {}; fail('SyntaxError: ' + e.message.replace(/^Error transforming .*?: /, '').replace(/ \\(\\d+:\\d+\\)$/, ''), at.line); }
} catch (e) { fail('React could not be downloaded. Check your internet connection and try again.'); }
if (js) {
  let rendered = false;
  const box = document.getElementById('root');
  const shown = { ...client, createRoot: el => { rendered = true; return client.createRoot(el || box); } };
  const require = name => {
    if (name === 'react') return React;
    if (name === 'react-dom/client' || name === 'react-dom') return shown;
    if (/\\.(css|svg|png|jpe?g)$/.test(name)) return {};
    throw new Error('"' + name + '" can\\'t be imported here. Only "react" works in this preview.');
  };
  try {
    const names = ${JSON.stringify(names)};
    const exports = {};
    const found = new Function('React', 'require', 'exports', js + '\\n;return {' + names.map(n => n + ': typeof ' + n + " === 'undefined' ? undefined : " + n).join(',') + '}')(React, require, exports);
    if (!rendered) {
      const pick = [exports.default, found.App, ...names.map(n => found[n]).reverse()].find(c => typeof c === 'function');
      if (!pick) console.error('Nothing to show yet: write a component, which is a function whose name starts with a capital letter.');
      else {
        client.createRoot(box).render(React.createElement(pick));
        if (pick.length && names.length === 1) console.info('Tip: this shows <' + names[0] + ' /> without props. Add an App component that uses it to see real values.');
      }
    }
  } catch (e) {
    const m = String(e.stack).match(/<anonymous>:(\\d+):\\d+/);
    fail(e.name + ': ' + e.message, m ? Number(m[1]) - 2 : undefined);
  }
}
window.__ready();
${SCRIPT_END}</body></html>`
}

export function previewDocument(code: string, lang: RunnableLanguage) {
  if (lang === 'react') return reactDocument(code)
  const head = CONSOLE_BRIDGE + WHEN_LOADED
  if (lang === 'html') {
    const place = [/<head(\s[^>]*)?>/i, /<html(\s[^>]*)?>/i, /<!doctype[^>]*>/i].find(tag => tag.test(code))
    return place ? code.replace(place, m => m + head) : `<!doctype html>${head}${code}`
  }
  // JavaScript that uses the page: run it in an empty page the learner's code can fill.
  return `<!doctype html><html><head>${head}</head><body><script>\n${code.replace(/<\/script/gi, '<\\/script')}\n${SCRIPT_END}</body></html>`
}
