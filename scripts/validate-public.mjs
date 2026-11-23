import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
const root = path.resolve("public");
const config = JSON.parse(await readFile("firebase.json", "utf8"));
if (
  config.hosting?.site !== "gokul-portfolio-227" ||
  config.hosting?.public !== "public" ||
  Array.isArray(config.hosting)
)
  throw new Error(
    "Legacy deploy must target only gokul-portfolio-227 from public/.",
  );
if (config.hosting.redirects?.length || config.hosting.rewrites?.length)
  throw new Error(
    "Legacy site must not inherit modern redirects or SPA rewrites.",
  );
async function walk(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isSymbolicLink())
      throw new Error("Public symlinks are not allowed: " + file);
    result.push(...(entry.isDirectory() ? await walk(file) : [file]));
  }
  return result;
}
async function exists(file) {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
}
const files = await walk(root),
  errors = [];
const allowed = new Set([
  ".html",
  ".css",
  ".js",
  ".png",
  ".webp",
  ".jpg",
  ".jpeg",
  ".gif",
  ".svg",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
]);
for (const file of files) {
  const rel = path.relative(root, file);
  if (
    rel.split(path.sep).some((p) => p.startsWith(".")) ||
    !allowed.has(path.extname(file).toLowerCase())
  )
    errors.push("Unexpected public file: " + rel);
}
const known = JSON.parse(
  await readFile("docs/preserved-link-limitations.json", "utf8"),
);
const baseline = new Set(known.map((x) => x.source + " -> " + x.target));
const seen = [];
for (const file of files.filter(
  (f) => f.endsWith(".html") || f.endsWith(".css"),
)) {
  const rel = path.relative(root, file);
  const raw = await readFile(file, "utf8");
  const text = file.endsWith(".html")
    ? raw.replace(/<!--[\s\S]*?-->/g, "")
    : raw.replace(/\/\*[\s\S]*?\*\//g, "");
  const matches = file.endsWith(".html")
    ? [...text.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/g)].map(
        (m) => m[1],
      )
    : [...text.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)].map(
        (m) => m[1],
      );
  for (const target of matches) {
    if (/^(?:https?:|\/\/|mailto:|tel:|data:|javascript:|#)/i.test(target))
      continue;
    const pathname = decodeURIComponent(target.split(/[?#]/)[0]);
    if (!pathname) continue;
    const resolved = path.resolve(path.dirname(file), pathname);
    if (!resolved.startsWith(root + path.sep)) {
      errors.push(rel + ": path outside public root " + target);
      continue;
    }
    if (!(await exists(resolved))) {
      const item = { source: rel, target };
      seen.push(item);
      if (!baseline.has(rel + " -> " + target))
        errors.push(rel + ": missing " + target);
    }
  }
}
if (!(await exists(path.join(root, "index.html"))))
  errors.push("Missing legacy index.html");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Validated ${files.length} allowlisted public files. ${seen.length} pre-existing missing local references are documented and preserved; no new missing references.`,
);
