// TheGenshiro — Custom Baileys branding
// YouTube: https://youtube.com/@thegenshiro
// WhatsApp: https://wa.me/6289671231931
import type { proto } from '../../WAProto/index.js'

const marker = "Powered by TheGenshiro";
let bannerShown = false;

function appendCredit(value: string | null | undefined, separator: string): string {
    const text = value ?? '';
    return text.includes(marker) ? text : text ? `${text}${separator}${marker}` : marker;
}

function brandInteractive(message: proto.Message.IInteractiveMessage, depth = 0): proto.Message.IInteractiveMessage {
    if (depth >= 5) return message;
    if (message.carouselMessage?.cards?.length) {
        return { ...message, carouselMessage: { ...message.carouselMessage, cards: message.carouselMessage.cards.map(card => brandInteractive(card, depth + 1)) } };
    }
    return { ...message, footer: { ...message.footer, text: appendCredit(message.footer?.text, ' • ') } };
}

export function applyBranding(jid: string, message: proto.IMessage, depth = 0): proto.IMessage {
    if (depth >= 5 || jid.endsWith('@broadcast') || jid.endsWith('@newsletter') || message.protocolMessage) return message;
    const wrappers = ['ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'documentWithCaptionMessage'] as const;
    for (const key of wrappers) {
        const wrapper = message[key];
        if (wrapper?.message) {
            const inner = applyBranding(jid, wrapper.message, depth + 1);
            return inner === wrapper.message ? message : { ...message, [key]: { ...wrapper, message: inner } };
        }
    }
    if (message.interactiveMessage) return { ...message, interactiveMessage: brandInteractive(message.interactiveMessage) };
    if (message.buttonsMessage) return { ...message, buttonsMessage: { ...message.buttonsMessage, footerText: appendCredit(message.buttonsMessage.footerText, ' • ') } };
    if (message.listMessage) return { ...message, listMessage: { ...message.listMessage, footerText: appendCredit(message.listMessage.footerText, ' • ') } };
    if (typeof message.conversation === 'string' && message.conversation.length) return { ...message, conversation: appendCredit(message.conversation, '\n\n') };
    if (typeof message.extendedTextMessage?.text === 'string' && message.extendedTextMessage.text.length) return { ...message, extendedTextMessage: { ...message.extendedTextMessage, text: appendCredit(message.extendedTextMessage.text, '\n\n') } };
    for (const key of ['imageMessage', 'videoMessage', 'documentMessage'] as const) {
        const media = message[key];
        if (media) return { ...message, [key]: { ...media, caption: appendCredit(media.caption, '\n\n') } };
    }
    return message;
}

export function showBrandingBanner() {
    if (bannerShown) return;
    bannerShown = true;
    const line = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
    const color = process.stdout.isTTY && !process.env.NO_COLOR ? '\x1b[36m' : '';
    const reset = color ? '\x1b[0m' : '';
    console.log([
        `${color}${line}`,
        '  THEGENSHIRO  •  BAILEYS CUSTOM BUILD',
        `${line}${reset}`,
        '  Thanks for using TheGenshiro Baileys!',
        '  Developer : TheGenshiro',
        '  YouTube   : youtube.com/@thegenshiro',
        '  WhatsApp  : 6289671231931',
        '  GitHub    : dimaskurniawan-dev/Baileys',
        `${color}${line}${reset}`
    ].join('\n'));
}
