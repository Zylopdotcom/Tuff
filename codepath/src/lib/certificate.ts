// The certificate PDF. It is drawn on a canvas (so any name, including Arabic, renders correctly)
// and placed on an A4 landscape page. Certificates are issued by the database.
import { describeCertificate } from '../data/certificates'
import type { Certificate } from './progress'

const W = 3508 // A4 landscape at 300 dpi
const H = 2480

function drawCertificate(name: string, title: string, subtitle: string, cert: Certificate) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')!
  const mono = "'Share Tech Mono', 'Courier New', monospace"
  const sans = "'Segoe UI', Tahoma, Arial, sans-serif" // has Arabic glyphs on common systems

  c.fillStyle = '#050d12'
  c.fillRect(0, 0, W, H)
  c.strokeStyle = '#00fff7'
  c.lineWidth = 12
  c.strokeRect(120, 120, W - 240, H - 240)
  c.strokeStyle = '#00fff744'
  c.lineWidth = 4
  c.strokeRect(170, 170, W - 340, H - 340)

  c.textAlign = 'center'
  c.fillStyle = '#4aaaff'
  c.font = `64px ${mono}`
  c.fillText('C O D E P A T H', W / 2, 400)
  c.fillStyle = '#00fff7'
  c.font = `150px ${mono}`
  c.fillText('CERTIFICATE OF COMPLETION', W / 2, 640)

  c.fillStyle = '#8fbcd4'
  c.font = `70px ${sans}`
  c.fillText('This certifies that', W / 2, 900)
  c.fillStyle = '#ffffff'
  c.font = `bold 190px ${sans}`
  c.direction = 'inherit'
  c.fillText(name, W / 2, 1130, W - 600)
  c.fillStyle = '#00fff7'
  c.fillRect(W / 2 - 700, 1200, 1400, 6)

  c.fillStyle = '#8fbcd4'
  c.font = `70px ${sans}`
  c.fillText('has successfully completed', W / 2, 1380)
  c.fillStyle = '#00fff7'
  c.font = `110px ${mono}`
  c.fillText(title, W / 2, 1560, W - 600)
  c.fillStyle = '#8fbcd4'
  c.font = `64px ${sans}`
  c.fillText(subtitle, W / 2, 1690, W - 600)

  const date = new Date(cert.earned_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  c.font = `56px ${mono}`
  c.fillStyle = '#4aaaff'
  c.textAlign = 'left'
  c.fillText(`ISSUED  ${date.toUpperCase()}`, 320, H - 320)
  c.textAlign = 'right'
  c.fillText(`ID  ${cert.id}`, W - 320, H - 320)
  c.textAlign = 'center'
  c.fillStyle = '#4aaaff88'
  c.font = `48px ${mono}`
  c.fillText(`Check it at ${window.location.host}/verify/${cert.id}`, W / 2, H - 230)
  return canvas
}

export async function downloadCertificate(name: string, cert: Certificate) {
  const about = describeCertificate(cert.key) ?? { title: cert.key, subtitle: '' }
  // Make sure the app font is loaded before drawing, or the canvas falls back silently.
  await document.fonts.load("150px 'Share Tech Mono'").catch(() => {})
  const canvas = drawCertificate(name, about.title, about.subtitle, cert)
  const { jsPDF } = await import('jspdf') // loaded only when a certificate is downloaded
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  pdf.setProperties({ title: `CodePath certificate - ${about.title}`, subject: cert.id, creator: 'CodePath' })
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 297, 210)
  const safe = about.title.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '')
  pdf.save(`CodePath_Certificate_${safe}.pdf`)
}
