# Experimental Zaps / instant media

Protocol references: https://github.com/WhiskeySockets/Baileys/blob/master/packages/proto/WAProto.proto and https://github.com/WhiskeySockets/Baileys/blob/master/packages/baileys/src/Socket/messages-send.ts (checked 2026-12-16). Field 135 is instantImageMessage; field 140 is instantVideoMessage. Upstream uses instant_image and instant_video in encrypted message media classification.

This branch adds native schema fields and makes the existing runtime shim conditional to avoid double encoding after regeneration. sendZap is an alias of sendInstant and accepts exactly one image or video. The old generated bindings and lib checked into the base commit are not updated in this commit: regenerate and build locally before use.

Node >=20; Yarn 4 via Corepack. Run corepack enable, yarn install, yarn build, yarn lint and yarn test. The generator runs as part of build. Use a test account and consented chat; do not use for unsolicited messaging. No media capture, screenshot or replay protection is bypassed. Native mobile rendering, video constraints, upload behavior and rollout eligibility must be verified with a real test device. No live test or full build was executed when preparing this AI-assisted draft.
