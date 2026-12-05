// Run from repository root after yarn install/build: node Example/halimahx-bot.mjs
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import pino from 'pino'
import makeWASocket, {
  DisconnectReason, makeCacheableSignalKeyStore, useMultiFileAuthState,
  jidNormalizedUser, Browsers
} from '../lib/index.js'

const root = resolve('baileys_auth_info-halimahx')
await mkdir(root, { recursive: true, mode: 0o700 })
const configPath = join(root, 'bot-settings.json')
const logger = pino({ level: 'silent' })
const { state, saveCreds } = await useMultiFileAuthState(join(root, 'session'))
let config = { alerts: false }
try {
  const stored = JSON.parse(await readFile(configPath, 'utf8'))
  config.alerts = stored.alerts === true
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
async function setAlerts(value) {
  const temp = configPath + '.tmp'
  await writeFile(temp, JSON.stringify({ alerts: value }), { mode: 0o600 })
  await rename(temp, configPath)
  config.alerts = value
}
const customCode = process.env.PAIRING_CODE || 'HALIMAHX'
if (!/^[A-Z0-9]{8}$/.test(customCode)) throw new Error('PAIRING_CODE harus 8 karakter A-Z/0-9')
let phone = process.env.WA_PHONE?.replace(/\D/g, '')
if (!state.creds.registered && !phone) {
  const rl = createInterface({ input: stdin, output: stdout })
  try { phone = (await rl.question('Nomor WhatsApp (kode negara, contoh 628xxx): ')).replace(/\D/g, '') }
  finally { rl.close() }
}
if (!state.creds.registered && !/^[1-9]\d{7,14}$/.test(phone || '')) {
  throw new Error('Nomor WhatsApp tidak valid')
}
if (!state.creds.registered && customCode === 'HALIMAHX') {
  console.warn('Kode pairing default dapat ditebak. Gunakan PAIRING_CODE unik pada pemakaian di lingkungan yang tidak tepercaya.')
}

function isViewOnce(message) {
  // Detect only. Never unwrap, download, save, or forward protected media.
  let current = message
  for (let i = 0; current && i < 8; i++) {
    if (current.viewOnceMessage || current.viewOnceMessageV2 || current.viewOnceMessageV2Extension) return true
    if (current.imageMessage?.viewOnce || current.videoMessage?.viewOnce || current.audioMessage?.viewOnce) return true
    current = current.ephemeralMessage?.message
  }
  return false
}
let failures = 0
let stopping = false
let socket
let reconnectTimer
const seen = new Map()
function remember(key) {
  if (seen.has(key)) return false
  seen.set(key, true)
  if (seen.size > 4096) seen.delete(seen.keys().next().value)
  return true
}
let pending = Promise.resolve()
function start() {
  if (stopping) return
  const sock = makeWASocket({
    logger,
    browser: Browsers.ubuntu('Chrome'),
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false,
    markOnlineOnConnect: false
  })
  socket = sock
  let closed = false
  let pairingRequested = false
  sock.ev.on('creds.update', () => {
    void saveCreds().catch(() => console.error('Gagal menyimpan sesi'))
  })
  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (closed || stopping) return
    if (connection === 'close') {
      closed = true
      const reason = lastDisconnect?.error?.output?.statusCode
      if ([DisconnectReason.loggedOut, DisconnectReason.badSession, DisconnectReason.connectionReplaced, DisconnectReason.forbidden].includes(reason)) {
        console.error('Sesi berhenti. Periksa perangkat tertaut dan sesi lokal.')
        stopping = true
        return
      }
      const delay = Math.min(60000, 1000 * 2 ** Math.min(failures++, 6))
      console.log('Koneksi terputus. Reconnect otomatis dalam ' + delay / 1000 + ' detik.')
      reconnectTimer = setTimeout(start, delay)
      return
    }
    if (connection === 'open') {
      failures = 0
      console.log('HALIMAHX bot online. Kirim !menu di Pesan untuk Diri Sendiri.')
    }
    if (qr && !state.creds.registered && !pairingRequested) {
      pairingRequested = true
      try {
        const code = await sock.requestPairingCode(phone, customCode)
        console.log('Pairing code: ' + code)
      } catch {
        pairingRequested = false
        console.error('Permintaan pairing gagal. Periksa nomor dan koneksi.')
      }
    }
  })
  sock.ev.on('messages.upsert', (event) => {
    if (closed || stopping || event.type !== 'notify' || event.requestId) return
    pending = pending.then(async () => {
      if (closed || stopping) return
      const owner = sock.user?.id && jidNormalizedUser(sock.user.id)
      const ownerLid = sock.user?.lid && jidNormalizedUser(sock.user.lid)
      if (!owner) return
      for (const m of event.messages) {
        try {
          const jid = m.key.remoteJid
          if (!jid || !m.key.id || !m.message) continue
          if (!jid.endsWith('@g.us') && !jid.endsWith('@s.whatsapp.net') && !jid.endsWith('@lid')) continue
          if (!remember(jid + ':' + (m.key.participant || '') + ':' + m.key.id)) continue
          const selfChat = [owner, ownerLid].filter(Boolean).includes(jidNormalizedUser(jid))
          if (m.key.fromMe && selfChat) {
            const text = (m.message.conversation || m.message.extendedTextMessage?.text || '').trim().toLowerCase()
            if (text === '!antivo on' || text === '!antivo off') {
              await setAlerts(text.endsWith(' on'))
              await sock.sendMessage(jid, { text: 'Notifikasi View Once: ' + (config.alerts ? 'ON' : 'OFF') })
            } else if (text === '!menu') {
              await sock.sendMessage(jid, { text: 'HALIMAHX BOT\n!ping - cek bot\n!antivo on/off - notifikasi View Once\n!antivo status - status fitur\nMedia View Once tidak disalin.' })
            } else if (text === '!ping') {
              await sock.sendMessage(jid, { text: 'Pong! Bot online.' })
            } else if (text === '!antivo status') {
              await sock.sendMessage(jid, { text: 'Notifikasi View Once: ' + (config.alerts ? 'ON' : 'OFF') })
            }
          } else if (!m.key.fromMe && config.alerts && isViewOnce(m.message)) {
            const source = jid.endsWith('@g.us') ? 'grup' : 'chat pribadi'
            await sock.sendMessage(owner, { text: 'View Once terdeteksi di ' + source + '. Buka pesan asli melalui WhatsApp. Minta pengirim mengirim versi biasa jika perlu disimpan.' })
          }
        } catch {
          console.error('Satu pesan gagal diproses.')
        }
      }
    }).catch(() => console.error('Gagal memproses batch pesan.'))
  })
}
function stop() {
  stopping = true
  clearTimeout(reconnectTimer)
  socket?.end(undefined)
  pending.finally(() => process.exit(0))
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
start()
