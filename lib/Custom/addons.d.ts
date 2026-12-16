import { proto } from '../../WAProto/index.js';
import type { BinaryNode } from '../WABinary/index.js';
import type { MiscMessageGenerationOptions, WAMediaUpload, WAMediaUploadFunction, WAMessageKey } from '../Types/index.js';
export type FlowButtonInput = {
    displayText: string;
    flowId: string;
    flowToken: string;
    flowAction?: 'navigate' | 'data_exchange';
    screen?: string;
    data?: Record<string, unknown>;
} & ({ type: 'flow' } | { type: 'galaxy_message' });
export type NativeButtonInput = FlowButtonInput | {
    type?: 'reply';
    displayText: string;
    id: string;
} | {
    type: 'url';
    displayText: string;
    url: string;
    merchantUrl?: string;
} | {
    type: 'copy';
    displayText: string;
    copyCode: string;
    id?: string;
} | {
    type: 'list';
    title: string;
    sections: Array<{
        title: string;
        rows: Array<{
            header?: string;
            title: string;
            description?: string;
            id: string;
        }>;
    }>;
};
export interface SendButtonsOptions {
    title?: string;
    subtitle?: string;
    text: string;
    footer?: string;
    image?: WAMediaUpload;
    video?: WAMediaUpload;
    buttons: NativeButtonInput[];
}
export interface CarouselCardInput {
    title?: string;
    subtitle?: string;
    body: string;
    footer?: string;
    image?: WAMediaUpload;
    video?: WAMediaUpload;
    buttons: NativeButtonInput[];
}
export interface SendCarouselOptions {
    text?: string;
    footer?: string;
    cards: CarouselCardInput[];
}
export interface SoundStickerInput {
    sticker: Buffer;
    audio: Buffer;
    seconds?: number;
    waveform?: Uint8Array | Buffer;
    width?: number;
    height?: number;
}
export interface StickerReactionInput {
    sticker: Buffer;
    isAnimated?: boolean;
    width?: number;
    height?: number;
    audio?: Buffer;
    seconds?: number;
    waveform?: Uint8Array | Buffer;
}
export interface InstantMediaInput {
    image?: WAMediaUpload;
    video?: WAMediaUpload;
    caption?: string;
}
interface CustomHelperDeps {
    getMeId: () => string;
    waUploadToServer: WAMediaUploadFunction;
    relayMessage: (jid: string, message: proto.IMessage, options: {
        messageId?: string;
        additionalNodes?: BinaryNode[];
    }) => Promise<string>;
}
/**
 * Patch static WAProto module untuk field beta terbaru:
 * - Message.audioStickerMessage (field 134)
 * - Message.instantImageMessage (field 135)
 * - Message.instantVideoMessage (field 140)
 * - StickerMessage.audioMessage (field 26)
 */
export declare function patchSoundStickerProto(): void;
export declare function createCustomHelpers({ getMeId, waUploadToServer, relayMessage }: CustomHelperDeps): {
    sendButtons: (jid: string, { title, subtitle, text, footer, image, video, buttons }: SendButtonsOptions, options?: MiscMessageGenerationOptions) => Promise<import("../Types/index.js").WAMessage>;
    sendCarousel: (jid: string, { text, footer, cards }: SendCarouselOptions, options?: MiscMessageGenerationOptions) => Promise<import("../Types/index.js").WAMessage>;
    sendSoundSticker: (jid: string, sound: SoundStickerInput, options?: MiscMessageGenerationOptions) => Promise<import("../Types/index.js").WAMessage>;
    sendStickerReaction: (jid: string, targetKey: WAMessageKey, input: Buffer | StickerReactionInput, options?: MiscMessageGenerationOptions) => Promise<import("../Types/index.js").WAMessage>;
    sendInstant: (jid: string, input: InstantMediaInput, options?: MiscMessageGenerationOptions) => Promise<import("../Types/index.js").WAMessage>;
    sendZap: (jid: string, input: InstantMediaInput, options?: MiscMessageGenerationOptions) => Promise<import("../Types/index.js").WAMessage>;
};
export {};
//# sourceMappingURL=addons.d.ts.map