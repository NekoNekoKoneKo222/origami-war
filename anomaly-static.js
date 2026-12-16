"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.join(__dirname, "public", "anomaly");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const importMap = html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1];
const importHash = crypto.createHash("sha256").update(importMap).digest("base64");
const csp = [
  "default-src 'self'",
  "script-src 'self' https://cdn.jsdelivr.net 'sha256-" + importHash + "'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://cdn.jsdelivr.net data: blob:",
  "font-src 'self'",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'"
].join("; ");
const mime = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".png":"image/png",".mp3":"audio/mpeg",".ttf":"font/ttf",".glb":"model/gltf-binary",".txt":"text/plain; charset=utf-8"};

function collect(dir, prefix="") {
  const entries = [];
  for (const item of fs.readdirSync(dir, {withFileTypes:true})) {
    const rel = prefix + item.name;
    if (item.isDirectory()) entries.push(...collect(path.join(dir,item.name),rel+"/"));
    else if (item.isFile() && mime[path.extname(rel)]) entries.push(rel);
  }
  return entries;
}
const files = new Set(["index.html", "LICENSES.txt", ...collect(path.join(root,"assets"),"assets/"), ...collect(path.join(root,"dist"),"dist/")]);

module.exports = function serveAnomaly(req,res,p) {
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  if (p === "/" || p === "/anomaly") {
    res.writeHead(302, {Location:"/anomaly/", "Cache-Control":"no-cache"});
    res.end();
    return true;
  }
  if (!p.startsWith("/anomaly/")) return false;
  const rel = p.slice("/anomaly/".length) || "index.html";
  if (!files.has(rel)) {
    res.writeHead(404, {"Content-Type":"text/plain; charset=utf-8"});
    res.end("Not found");
    return true;
  }
  const filename = path.join(root,rel);
  const content = fs.readFileSync(filename);
  res.writeHead(200, {
    "Content-Type":mime[path.extname(rel)],
    "Content-Length":content.length,
    "Content-Security-Policy":csp.replace("connect-src 'self'", "connect-src 'self'" + (/^[a-z0-9.:-]+$/i.test(req.headers.host || "") ? " ws://" + req.headers.host + " wss://" + req.headers.host : "")),
    "Cache-Control":"no-cache"
  });
  res.end(req.method === "HEAD" ? undefined : content);
  return true;
};
