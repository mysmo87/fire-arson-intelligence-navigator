#!/usr/bin/env node
'use strict';
/* Build step: removes ONNX runtime binaries the service never loads (other operating systems and
   architectures, and the CUDA and TensorRT GPU providers), which cuts the image by about 500 MB.
   CPU inference on the build platform is unaffected. */
const fs = require('node:fs');
const path = require('node:path');
const base = path.join(__dirname, '..', 'node_modules', 'onnxruntime-node', 'bin');
if (!fs.existsSync(base)) { console.log('onnxruntime-node not installed; nothing to prune'); process.exit(0); }
let freed = 0;
const size = p => { const s = fs.statSync(p); return s.isDirectory() ? fs.readdirSync(p).reduce((a, f) => a + size(path.join(p, f)), 0) : s.size; };
const rm = p => { if (fs.existsSync(p)) { freed += size(p); fs.rmSync(p, { recursive: true, force: true }); } };
for (const napi of fs.readdirSync(base)) {
  const dir = path.join(base, napi);
  for (const os of fs.readdirSync(dir)) {
    if (os !== process.platform) { rm(path.join(dir, os)); continue; }
    for (const arch of fs.readdirSync(path.join(dir, os))) {
      if (arch !== process.arch) { rm(path.join(dir, os, arch)); continue; }
      for (const f of fs.readdirSync(path.join(dir, os, arch))) if (/providers_(cuda|tensorrt|rocm|migraphx|openvino)/.test(f)) rm(path.join(dir, os, arch, f));
    }
  }
}
console.log(`pruned ${(freed / 1048576).toFixed(0)} MB of unused runtime binaries`);
