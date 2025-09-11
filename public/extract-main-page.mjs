#!/usr/bin/env node
// Extrai a página principal e todos os imports locais para um único arquivo .tsx
// Uso: node extract-main-page.mjs --repo <url> [--entry <path>] [--out <arquivo>]
// Requer: Node 18+, Git instalado no PATH.

import { execSync } from "node:child_process";
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve, relative, sep, extname } from "node:path";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, arr) => {
  if (cur.startsWith("--")) acc.push([cur.replace(/^--/, ""), arr[i+1] && !arr[i+1].startsWith("--") ? arr[i+1] : true]);
  return acc;
}, []));
const repo = args.repo;
if (!repo) {
  console.error("Erro: informe --repo <url>");
  process.exit(1);
}
const outFile = args.out && args.out !== true ? args.out : "pagina_principal_consolidada.tsx";

// pasta temp
const temp = mkdtempSync(join(tmpdir(), "extract-main-page-"));
const repoDir = join(temp, "repo");
try {
  execSync(`git clone --depth 1 ${repo} "${repoDir}"`, { stdio: "ignore" });
} catch (e) {
  console.error("Falha ao clonar o repositório:", e?.message || e);
  process.exit(1);
}

// heurística de entry
const candidateEntries = [
  args.entry && args.entry !== true ? args.entry : null,
  "src/pages/Index.tsx",
  "src/pages/index.tsx",
  "src/pages/Home.tsx",
  "src/Index.tsx",
  "src/App.tsx"
].filter(Boolean);

let entry = candidateEntries.find(p => existsSync(join(repoDir, p)));
if (!entry) {
  // fallback: procurar por arquivos com "export default" em src/pages
  const pagesDir = join(repoDir, "src", "pages");
  if (existsSync(pagesDir)) {
    const stack = [pagesDir];
    while (stack.length) {
      const p = stack.pop();
      for (const f of readdirSync(p)) {
        const full = join(p, f);
        const st = statSync(full);
        if (st.isDirectory()) stack.push(full);
        else if (/\.(tsx|ts|jsx|js)$/.test(f)) {
          const txt = readFileSync(full, "utf8");
          if (/export\s+default\s+/.test(txt)) {
            entry = relative(repoDir, full);
            break;
          }
        }
      }
      if (entry) break;
    }
  }
}
if (!entry) {
  console.error("Não encontrei entry. Informe explicitamente com --entry <caminho-relativo>");
  process.exit(1);
}

// resolve alias '@/'
const aliasMap = { "@": "src" };

// extensões possíveis para resolver imports sem extensão
const exts = ["", ".tsx", ".ts", ".jsx", ".js", "/index.tsx", "/index.ts", "/index.jsx", "/index.js", ".css", ".scss"];

// utilidades
const isLocal = (spec) => spec.startsWith(".") || spec.startsWith("@/");
const mapAlias = (spec) => spec.startsWith("@/") ? spec.replace(/^@\//, aliasMap["@"] + "/") : spec;

// resolve arquivo relativo ao arquivo atual
function resolveImport(baseFileAbs, spec) {
  let mapped = mapAlias(spec);
  let abs;
  if (mapped.startsWith(".")) abs = resolve(dirname(baseFileAbs), mapped);
  else abs = resolve(repoDir, mapped); // alias já mapeado
  for (const e of exts) {
    const t = abs + e;
    if (existsSync(t)) return t;
  }
  return null;
}

// extrator recursivo
const visited = new Set();
const orderedFiles = [];

function parseImports(src) {
  const imports = [];
  const regex = /\bimport\s+(?:[^'\"]*from\s+)?['\"]([^'\"]+)['\"];?|require\(\s*['\"]([^'\"]+)['\"]\s*\)/g;
  let m;
  while ((m = regex.exec(src))) {
    const spec = m[1] || m[2];
    if (spec) imports.push(spec);
  }
  return imports;
}

function collect(fileAbs) {
  if (visited.has(fileAbs)) return;
  visited.add(fileAbs);

  let txt = readFileSync(fileAbs, "utf8");
  const specs = parseImports(txt);
  for (const s of specs) {
    if (!isLocal(s)) continue;
    const resolved = resolveImport(fileAbs, s);
    if (!resolved) continue;
    // ignorar assets binários
    if (/\.(png|jpe?g|gif|svg|ico|webp|avif|ttf|woff2?)$/i.test(resolved)) continue;
    collect(resolved);
  }
  orderedFiles.push(fileAbs);
}

// start
const entryAbs = join(repoDir, entry);
collect(entryAbs);

// gerar saída
let out = "";
out += `/**\n * Consolidação gerada por extract-main-page.mjs\n * Repo: ${repo}\n * Entry: ${entry}\n * Arquivos inclusos: ${orderedFiles.length}\n * Observação: imports externos permanecem intactos. Objetivo é leitura/inspeção, não build.\n */\n\n`;

for (const f of orderedFiles) {
  const rel = relative(repoDir, f).split(sep).join("/");
  let code = readFileSync(f, "utf8");
  out += `// ===== FILE: ${rel}\n`;
  out += code;
  if (!out.endsWith("\n")) out += "\n";
  out += `// ===== END FILE: ${rel}\n\n`;
}

// escreve arquivo
writeFileSync(outFile, out, "utf8");
console.log(`OK -> ${outFile}`);
console.log(`Arquivos consolidados:`);
for (const f of orderedFiles) console.log(" - " + relative(repoDir, f).split(sep).join("/"));

