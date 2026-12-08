<p align="center">
  <img src="https://raw.githubusercontent.com/dimaskurniawan-dev/Baileys/1fdeabbe2a17243956df6c96fc40a73a22b83e5b/.github/assets/thegenshiro-banner.svg" alt="TheGenshiro — 10-second cinematic motion identity" width="100%" />
</p>

<p align="center">
  <sub>Custom build · Fork of <a href="https://github.com/WhiskeySockets/Baileys">WhiskeySockets/Baileys</a> · MIT License</sub>
</p>

## TheGenshiro branding

This custom build prints a thank-you banner once per Node.js process when `makeWASocket()` is called. Outgoing chat text and media captions automatically include `Powered by TheGenshiro`; native interactive, button and list messages use their footer, preserving existing footer text. Carousel cards use their individual footers. Branding is idempotent and leaves quoted content unchanged. Status broadcasts, newsletters, protocol messages, retries at the relay layer, and message types without a caption or footer are not branded. This changes visible message content by design; it is not an immutable watermark or a change to the upstream MIT license.

Developer: [TheGenshiro](https://youtube.com/@thegenshiro) · [WhatsApp](https://wa.me/6289671231931).

## WhatsApp Flow buttons (experimental)

`sendButtons()` and `sendCarousel()` accept `type: 'flow'` (alias `'galaxy_message'`). Use a Flow ID, token and first screen from your own authorized WhatsApp Business integration. The helper serializes the native-flow payload; it does not create, publish or authorize a Flow. WhatsApp client/account support is required.

```js
await sock.sendButtons(jid, {
  text: 'p',
  buttons: [{
    type: 'flow', displayText: 'Open',
    flowId: process.env.WA_FLOW_ID,
    flowToken: process.env.WA_FLOW_TOKEN,
    screen: 'START'
  }]
})
```

For endpoint-driven flows set `flowAction: 'data_exchange'` and omit `screen` and `data`. For navigation use the actual first-screen ID and optionally `data`.

## Handling send timeouts safely

A 408 from `sendRawMessage` means the socket write did not finish within its configured deadline. It does not confirm whether a recipient received a message. This release logs 408 errors from the high-level `sendMessage` API without including message content, recipient IDs or tokens, and preserves the original rejection. Raw relay deadlines and retry behavior are unchanged.

Catch normal send failures in your application instead of terminating the process or automatically resending:

```js
try {
  await sock.sendMessage(selfJid, { text: 'Connection check' })
} catch (err) {
  console.error('Send failed:', err.output?.statusCode ?? 'unknown')
}
```

For diagnosis, enable the existing logger at `warn` level, test a single ordinary message in your own chat, and keep the connection-open handler free of automatic message sends. Do not clear authentication state just because a send timed out. A timeout is not a delivery receipt, and this patch does not promise delivery or prevent network/server failures.
