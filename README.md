# Zaps runtime-only experimental distribution

Uses the checked-in compiled lib and WAProto from 88abc4f with a minimal JS patch for instant_image/instant_video and sendZap. No prepare, prepack or devDependencies. Existing instant protobuf runtime shim, not regenerated native bindings. This branch is a JS distribution for the test bot; source development stays on experimental/zaps. Install and live WhatsApp validation not performed. Keep sharp for media thumbnails and required runtime dependencies; audio-decode is optional. Source-only security/dependency fixes are not guaranteed in this snapshot. Test accounts only. AI-assisted changes.

## Lite.2: music and own-status sync

Includes the v0.8 music mediatype patch and v0.11 own-status history extraction; recognizes own LID when classifying incoming Status messages. Existing generated protobufs are unchanged; musicMessage still uses the bot runtime codec. No development dependencies or build hooks. No live WhatsApp validation or dependency install performed. History sync may not be resent on existing sessions, and live Status delivery is not guaranteed. AI-assisted draft.
