// Deploy the checked-in prebuilt bundles, without npm registry access.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
for(const f of ['dist/bundle.js','server/engine.cjs','server/online.cjs','scripts/preview.mjs']){if(!fs.existsSync(path.join(root,f)))throw Error('Missing '+f);if(f==='dist/bundle.js')execFileSync(process.execPath,['--input-type=module','--check'],{input:fs.readFileSync(path.join(root,f)),stdio:['pipe','inherit','inherit']});else execFileSync(process.execPath,['--check',path.join(root,f)],{stdio:'inherit'});}
fs.copyFileSync(path.join(root,'styles.css'),path.join(dist,'styles.css'));
fs.cpSync(path.join(root,'assets'),path.join(dist,'assets'),{recursive:true});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script\s+src="https:\/\/www\.gstatic\.com\/pillowfort\/storage\/v1\.js"[^>]*><\/script>/g,'').replace('src="dist/bundle.js"','src="bundle.js"');
fs.writeFileSync(path.join(dist,'index.html'),html);
console.log('Prebuilt online server and client ready.');
