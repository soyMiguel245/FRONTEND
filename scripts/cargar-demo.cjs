const path = require("node:path");
const fs = require("node:fs");
const ts = require("typescript");
const Module = require("node:module");
const raiz = path.resolve(__dirname,"../src");
const cache = new Map();
function cargar(nombre, base=raiz) {
  const ruta = path.resolve(nombre.startsWith("@/") ? raiz : base,nombre.replace(/^@\//,""))+".ts";
  if (cache.has(ruta)) return cache.get(ruta).exports;
  const modulo = new Module(ruta,module);
  cache.set(ruta,modulo);
  modulo.require = ref => ["node:crypto","next/server"].includes(ref) ? require(ref) : cargar(ref,path.dirname(ruta));
  modulo._compile(ts.transpileModule(fs.readFileSync(ruta,"utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
  }).outputText,ruta);
  return modulo.exports;
}
module.exports = cargar;
