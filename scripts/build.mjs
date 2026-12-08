import { build } from 'esbuild';
await build({entryPoints:['src/main.ts'],bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,outfile:'dist/bundle.js'});
await build({entryPoints:['src/serverEngine.ts'],bundle:true,format:'esm',platform:'node',target:'node22',packages:'external',outfile:'dist/serverEngine.mjs'});
