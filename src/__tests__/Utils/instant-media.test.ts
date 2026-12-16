import { proto } from '../../../WAProto/index.js'
import { patchSoundStickerProto } from '../../Custom/addons'
import protobuf from 'protobufjs'

describe('instant media protobuf', () => {
	beforeAll(() => patchSoundStickerProto())

	it.each([
		['instantImageMessage', 135],
		['instantVideoMessage', 140]
	] as const)('round-trips %s without duplicate fields', (key, field) => {
		const message = proto.Message.fromObject({ [key]: { mimetype: key === 'instantImageMessage' ? 'image/jpeg' : 'video/mp4' } })
		const bytes = proto.Message.encode(message).finish()
		const reader = protobuf.Reader.create(bytes)
		const tags: number[] = []
		while (reader.pos < reader.len) {
			const tag = reader.uint32()
			tags.push(tag >>> 3)
			reader.skipType(tag & 7)
		}
		expect(tags).toEqual([field])
		const decoded = proto.Message.decode(bytes)
		expect(proto.Message.toObject(decoded)).toHaveProperty(key)
	})
})
