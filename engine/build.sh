#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
tmp="$(mktemp ./engine/depth.XXXXXX)"
trap 'rm -f "$tmp"' EXIT
"${ZIG:-zig}" cc -target wasm32-freestanding -O3 -ffast-math -fno-builtin -nostdlib -Wl,--no-entry -Wl,--export=__heap_base -Wl,--export=uniforms -Wl,--export=shadowM -Wl,--export=sky -Wl,--export=draw -Wl,--export=begin -Wl,--export=finish -s engine/triangles.c -o "$tmp"
node --input-type=module - "$tmp" <<'NODE'
import fs from 'node:fs'
const code=fs.readFileSync(process.argv[2])
new WebAssembly.Instance(new WebAssembly.Module(code))
fs.writeFileSync('docs/triangles.js',"// Generated from engine/triangles.c by engine/build.sh\nexport const program='"+code.toString('base64')+"'\n")
NODE
