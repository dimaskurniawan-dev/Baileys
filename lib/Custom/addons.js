import protobuf from 'protobufjs';
import { proto } from '../../WAProto/index.js';
import { generateMessageIDV2, generateWAMessageFromContent, prepareWAMessageMedia } from '../Utils/index.js';
let protoPatched = false;
/**
 * Patch static WAProto module untuk field beta terbaru:
 * - Message.audioStickerMessage (field 134)
 * - Message.instantImageMessage (field 135)
 * - Message.instantVideoMessage (field 140)
 * - StickerMessage.audioMessage (field 26)
 */
export function patchSoundStickerProto() {
    if (protoPatched)
        return;
    protoPatched = true;
    const MessageCls = proto.Message;
    const StickerCls = proto.Message.StickerMessage;
    const FutureProofCls = proto.Message.FutureProofMessage;
    const AudioCls = proto.Message.AudioMessage;
    const ImageCls = proto.Message.ImageMessage;
    const VideoCls = proto.Message.VideoMessage;
    const nativeInstantImage = 'instantImageMessage' in MessageCls.prototype;
    const nativeInstantVideo = 'instantVideoMessage' in MessageCls.prototype;
    if (MessageCls && FutureProofCls) {
        const origMsgCreate = MessageCls.create.bind(MessageCls);
        const origMsgFromObject = MessageCls.fromObject.bind(MessageCls);
        const origMsgEncode = MessageCls.encode.bind(MessageCls);
        const origMsgDecode = MessageCls.decode.bind(MessageCls);
        MessageCls.create = (properties) => {
            const msg = origMsgCreate(properties);
            if (properties?.audioStickerMessage != null) {
                msg.audioStickerMessage = FutureProofCls.create(properties.audioStickerMessage);
            }
            if (!nativeInstantImage && properties?.instantImageMessage != null && ImageCls) {
                msg.instantImageMessage = ImageCls.create(properties.instantImageMessage);
            }
            if (!nativeInstantVideo && properties?.instantVideoMessage != null && VideoCls) {
                msg.instantVideoMessage = VideoCls.create(properties.instantVideoMessage);
            }
            return msg;
        };
        MessageCls.fromObject = (object) => {
            const msg = origMsgFromObject(object);
            if (object?.audioStickerMessage != null) {
                msg.audioStickerMessage = FutureProofCls.fromObject(object.audioStickerMessage);
            }
            if (!nativeInstantImage && object?.instantImageMessage != null && ImageCls) {
                msg.instantImageMessage = ImageCls.fromObject(object.instantImageMessage);
            }
            if (!nativeInstantVideo && object?.instantVideoMessage != null && VideoCls) {
                msg.instantVideoMessage = VideoCls.fromObject(object.instantVideoMessage);
            }
            return msg;
        };
        MessageCls.encode = (message, writer) => {
            const w = writer || protobuf.Writer.create();
            origMsgEncode(message, w);
            if (message?.audioStickerMessage != null) {
                // Field 134: (134 << 3) | 2 = 1074
                FutureProofCls.encode(message.audioStickerMessage, w.uint32(1074).fork()).ldelim();
            }
            if (!nativeInstantImage && message?.instantImageMessage != null && ImageCls) {
                // Field 135: (135 << 3) | 2 = 1082
                ImageCls.encode(message.instantImageMessage, w.uint32(1082).fork()).ldelim();
            }
            if (!nativeInstantVideo && message?.instantVideoMessage != null && VideoCls) {
                // Field 140: (140 << 3) | 2 = 1122
                VideoCls.encode(message.instantVideoMessage, w.uint32(1122).fork()).ldelim();
            }
            return w;
        };
        MessageCls.decode = (reader, length) => {
            const r = reader instanceof protobuf.Reader ? reader : protobuf.Reader.create(reader);
            const startPos = r.pos;
            const endPos = length === undefined ? r.len : r.pos + length;
            const decoded = origMsgDecode(r, length);
            try {
                if (r.buf && endPos > startPos) {
                    const scan = protobuf.Reader.create(r.buf);
                    scan.pos = startPos;
                    while (scan.pos < endPos) {
                        const tag = scan.uint32();
                        const fieldNo = tag >>> 3;
                        const wireType = tag & 7;
                        if (fieldNo === 0)
                            break;
                        if (fieldNo === 134 && wireType === 2) {
                            ;
                            decoded.audioStickerMessage = FutureProofCls.decode(scan, scan.uint32());
                        }
                        else if (fieldNo === 135 && wireType === 2 && !nativeInstantImage && ImageCls) {
                            ;
                            decoded.instantImageMessage = ImageCls.decode(scan, scan.uint32());
                        }
                        else if (fieldNo === 140 && wireType === 2 && !nativeInstantVideo && VideoCls) {
                            ;
                            decoded.instantVideoMessage = VideoCls.decode(scan, scan.uint32());
                        }
                        else {
                            scan.skipType(wireType);
                        }
                    }
                }
            }
            catch { }
            return decoded;
        };
    }
    if (StickerCls && AudioCls) {
        const origStickerCreate = StickerCls.create.bind(StickerCls);
        const origStickerFromObject = StickerCls.fromObject.bind(StickerCls);
        const origStickerEncode = StickerCls.encode.bind(StickerCls);
        const origStickerDecode = StickerCls.decode.bind(StickerCls);
        StickerCls.create = (properties) => {
            const msg = origStickerCreate(properties);
            if (properties?.audioMessage != null) {
                msg.audioMessage = AudioCls.create(properties.audioMessage);
            }
            return msg;
        };
        StickerCls.fromObject = (object) => {
            const msg = origStickerFromObject(object);
            if (object?.audioMessage != null) {
                msg.audioMessage = AudioCls.fromObject(object.audioMessage);
            }
            return msg;
        };
        StickerCls.encode = (message, writer) => {
            const w = writer || protobuf.Writer.create();
            origStickerEncode(message, w);
            if (message?.audioMessage != null) {
                AudioCls.encode(message.audioMessage, w.uint32(210).fork()).ldelim();
            }
            return w;
        };
        StickerCls.decode = (reader, length) => {
            const r = reader instanceof protobuf.Reader ? reader : protobuf.Reader.create(reader);
            const startPos = r.pos;
            const endPos = length === undefined ? r.len : r.pos + length;
            const decoded = origStickerDecode(r, length);
            try {
                if (r.buf && endPos > startPos) {
                    const scan = protobuf.Reader.create(r.buf);
                    scan.pos = startPos;
                    while (scan.pos < endPos) {
                        const tag = scan.uint32();
                        const fieldNo = tag >>> 3;
                        const wireType = tag & 7;
                        if (fieldNo === 0)
                            break;
                        if (fieldNo === 26 && wireType === 2) {
                            ;
                            decoded.audioMessage = AudioCls.decode(scan, scan.uint32());
                        }
                        else {
                            scan.skipType(wireType);
                        }
                    }
                }
            }
            catch { }
            return decoded;
        };
    }
}
function mapNativeButtons(buttons) {
    return buttons.map(btn => {
        if (btn.type === 'flow' || btn.type === 'galaxy_message') {
            if (typeof btn.flowId !== 'string' || !/^\d+$/.test(btn.flowId)) {
                throw new Error('Flow button requires a numeric flowId string')
            }
            if (typeof btn.flowToken !== 'string' || !btn.flowToken.trim()) {
                throw new Error('Flow button requires a non-empty flowToken')
            }
            if (typeof btn.displayText !== 'string' || !btn.displayText.trim()) {
                throw new Error('Flow button requires displayText')
            }
            const action = btn.flowAction ?? 'navigate'
            if (action !== 'navigate' && action !== 'data_exchange') {
                throw new Error('Invalid flowAction')
            }
            if (action === 'navigate' && (typeof btn.screen !== 'string' || !btn.screen.trim())) {
                throw new Error('Flow navigate requires a screen ID')
            }
            if (action === 'data_exchange' && (btn.screen !== undefined || btn.data !== undefined)) {
                throw new Error('Flow data_exchange does not accept initial screen or data')
            }
            return {
                name: 'galaxy_message',
                buttonParamsJson: JSON.stringify({
                    flow_message_version: '3',
                    flow_id: btn.flowId,
                    flow_token: btn.flowToken,
                    flow_cta: btn.displayText,
                    flow_action: action,
                    ...(action === 'navigate' ? {
                        flow_action_payload: {
                            screen: btn.screen,
                            ...(btn.data !== undefined ? { data: btn.data } : {})
                        }
                    } : {})
                })
            }
        }
        if (btn.type === 'url') {
            return {
                name: 'cta_url',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText,
                    url: btn.url,
                    merchant_url: btn.merchantUrl || btn.url
                })
            };
        }
        if (btn.type === 'copy') {
            return {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.displayText,
                    id: btn.id || btn.copyCode,
                    copy_code: btn.copyCode
                })
            };
        }
        if (btn.type === 'list') {
            return {
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: btn.title,
                    sections: btn.sections
                })
            };
        }
        return {
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({
                display_text: btn.displayText,
                id: btn.id
            })
        };
    });
}
const NATIVE_FLOW_BIZ_NODES = [
    {
        tag: 'biz',
        attrs: {},
        content: [
            {
                tag: 'interactive',
                attrs: { type: 'native_flow', v: '1' },
                content: [
                    {
                        tag: 'native_flow',
                        attrs: { v: '9', name: 'mixed' }
                    }
                ]
            }
        ]
    }
];
export function createCustomHelpers({ getMeId, waUploadToServer, relayMessage }) {
    patchSoundStickerProto();
    const buildHeader = async (title, subtitle, image, video) => {
        const upload = { upload: waUploadToServer };
        if (image) {
            const { imageMessage } = await prepareWAMessageMedia({ image }, upload);
            return {
                title: title || '',
                subtitle: subtitle || '',
                hasMediaAttachment: true,
                imageMessage
            };
        }
        if (video) {
            const { videoMessage } = await prepareWAMessageMedia({ video }, upload);
            return {
                title: title || '',
                subtitle: subtitle || '',
                hasMediaAttachment: true,
                videoMessage
            };
        }
        if (title || subtitle) {
            return {
                title: title || '',
                subtitle: subtitle || '',
                hasMediaAttachment: false
            };
        }
        return undefined;
    };
    const sendButtons = async (jid, { title, subtitle, text, footer, image, video, buttons }, options = {}) => {
        const userJid = getMeId();
        const header = await buildHeader(title, subtitle, image, video);
        const interactiveContent = {
            messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2
            },
            interactiveMessage: {
                body: { text },
                footer: footer ? { text: footer } : undefined,
                header,
                nativeFlowMessage: {
                    buttons: mapNativeButtons(buttons),
                    messageVersion: 1
                }
            }
        };
        const msg = generateWAMessageFromContent(jid, interactiveContent, {
            userJid,
            messageId: generateMessageIDV2(userJid),
            ...options
        });
        await relayMessage(jid, msg.message, {
            messageId: msg.key.id,
            additionalNodes: NATIVE_FLOW_BIZ_NODES
        });
        return msg;
    };
    const sendCarousel = async (jid, { text, footer, cards }, options = {}) => {
        const userJid = getMeId();
        const builtCards = await Promise.all(cards.map(async (card) => ({
            header: await buildHeader(card.title, card.subtitle, card.image, card.video),
            body: { text: card.body },
            footer: card.footer ? { text: card.footer } : undefined,
            nativeFlowMessage: {
                buttons: mapNativeButtons(card.buttons),
                messageVersion: 1
            }
        })));
        const carouselContent = {
            messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2
            },
            interactiveMessage: {
                body: text ? { text } : undefined,
                footer: footer ? { text: footer } : undefined,
                carouselMessage: {
                    cards: builtCards,
                    messageVersion: 1
                }
            }
        };
        const msg = generateWAMessageFromContent(jid, carouselContent, {
            userJid,
            messageId: generateMessageIDV2(userJid),
            ...options
        });
        await relayMessage(jid, msg.message, {
            messageId: msg.key.id,
            additionalNodes: NATIVE_FLOW_BIZ_NODES
        });
        return msg;
    };
    const sendSoundSticker = async (jid, sound, options = {}) => {
        const userJid = getMeId();
        const upload = { upload: waUploadToServer };
        const { audioMessage } = await prepareWAMessageMedia({
            audio: sound.audio,
            mimetype: 'audio/ogg; codecs=opus',
            ptt: false,
            seconds: sound.seconds
        }, upload);
        const { stickerMessage } = await prepareWAMessageMedia({
            sticker: sound.sticker,
            isAnimated: true,
            width: sound.width,
            height: sound.height
        }, upload);
        const content = {
            audioStickerMessage: {
                message: {
                    stickerMessage: {
                        ...stickerMessage,
                        audioMessage: {
                            ...audioMessage,
                            waveform: sound.waveform
                        }
                    }
                }
            }
        };
        const msg = generateWAMessageFromContent(jid, content, {
            userJid,
            messageId: generateMessageIDV2(userJid),
            ...options
        });
        await relayMessage(jid, msg.message, {
            messageId: msg.key.id
        });
        return msg;
    };
    const sendStickerReaction = async (jid, targetKey, input, options = {}) => {
        const userJid = getMeId();
        const upload = { upload: waUploadToServer };
        const data = Buffer.isBuffer(input) ? { sticker: input } : input;
        const { stickerMessage } = await prepareWAMessageMedia({
            sticker: data.sticker,
            isAnimated: data.isAnimated ?? false,
            width: data.width ?? 64,
            height: data.height ?? 64
        }, upload);
        let innerMessage = { stickerMessage };
        if (data.audio) {
            const { audioMessage } = await prepareWAMessageMedia({
                audio: data.audio,
                mimetype: 'audio/ogg; codecs=opus',
                ptt: false,
                seconds: data.seconds
            }, upload);
            innerMessage = {
                audioStickerMessage: {
                    message: {
                        stickerMessage: {
                            ...stickerMessage,
                            audioMessage: {
                                ...audioMessage,
                                waveform: data.waveform
                            }
                        }
                    }
                }
            };
        }
        const content = {
            associatedChildMessage: {
                message: innerMessage
            },
            messageContextInfo: {
                messageAssociation: {
                    associationType: 11,
                    parentMessageKey: {
                        remoteJid: targetKey.remoteJid || jid,
                        fromMe: Boolean(targetKey.fromMe),
                        id: targetKey.id,
                        ...(targetKey.participant ? { participant: targetKey.participant } : {})
                    }
                }
            }
        };
        const msg = generateWAMessageFromContent(jid, content, {
            userJid,
            messageId: generateMessageIDV2(userJid),
            ...options
        });
        await relayMessage(jid, msg.message, {
            messageId: msg.key.id,
            additionalNodes: [
                {
                    tag: 'meta',
                    attrs: { message_association_type: 'sticker_annotation' },
                    content: undefined
                }
            ]
        });
        return msg;
    };
    /**
     * Kirim WhatsApp Instants (foto field 135 / video field 140)
     */
    const sendInstant = async (jid, input, options = {}) => {
        if (Boolean(input.image) === Boolean(input.video)) throw new Error('Provide exactly one image or video');
        const userJid = getMeId();
        const upload = { upload: waUploadToServer };
        let content;
        if (input.video) {
            const { videoMessage } = await prepareWAMessageMedia({ video: input.video, caption: input.caption }, upload);
            content = { instantVideoMessage: videoMessage };
        }
        else if (input.image) {
            const { imageMessage } = await prepareWAMessageMedia({ image: input.image, caption: input.caption }, upload);
            content = { instantImageMessage: imageMessage };
        }
        else {
            throw new Error('Berikan parameter image atau video untuk sendInstant.');
        }
        const msg = generateWAMessageFromContent(jid, content, {
            userJid,
            messageId: generateMessageIDV2(userJid),
            ...options
        });
        await relayMessage(jid, msg.message, {
            messageId: msg.key.id
        });
        return msg;
    };
    return {
        sendButtons,
        sendCarousel,
        sendSoundSticker,
        sendStickerReaction,
        sendInstant,
        sendZap: sendInstant
    };
}
//# sourceMappingURL=addons.js.map