import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const root = process.cwd();
const iconDir = path.join(root, "public/assets/icons");
const componentPath = path.join(root, "src/elements/icon/index.jsx");
const sourceRoot = path.join(root, "src");
const component = await readFile(componentPath, "utf8");

const aliasBlock = component.match(/const aliases=\{([\s\S]*?)\n\};/)?.[1] ?? "";
const availableBlock = component.match(/const available=new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? "";
const aliases = [...aliasBlock.matchAll(/"([^"]+)"\s*:\s*"([^"]+)"/g)].map(match => [match[1], match[2]]);
const available = [...availableBlock.matchAll(/"([^"]+)"/g)].map(match => match[1]);
const files = (await readdir(iconDir)).filter(file => file.endsWith(".svg"));
const fileSet = new Set(files.map(file => file.replace(/\.svg$/, "")));
const errors = [];

for (const [label, target] of aliases) {
  if (!fileSet.has(target)) errors.push("Alias " + label + " points to missing icon " + target + ".");
}
for (const name of available) {
  if (!fileSet.has(name)) errors.push("Available icon " + name + " has no SVG asset.");
}

const hashes = new Map();
for (const file of files) {
  const content = await readFile(path.join(iconDir, file));
  const hash = createHash("sha256").update(content).digest("hex");
  const prior = hashes.get(hash);
  if (prior) errors.push("Duplicate SVG artwork: " + prior + " and " + file + ".");
  else hashes.set(hash, file);
  const source = content.toString("utf8");
  if (!source.includes("<svg") || !source.includes("viewBox=")) {
    errors.push("Invalid SVG structure: " + file + ".");
  }
}

async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await scan(full);
    else if (/\.(jsx|js|tsx|ts)$/.test(entry.name)) {
      const source = await readFile(full, "utf8");
      for (const match of source.matchAll(/<Icon\b[^>]*?name=["']([^"']+)["']/g)) {
        const name = match[1];
        if (!aliases.some(([label]) => label === name) && !available.includes(name)) {
          errors.push("Unregistered icon name " + name + " in " + path.relative(root, full) + ".");
        }
      }
      for (const match of source.matchAll(/<Card\b[^>]*?title=["']([^"']+)["']/g)) {
        const title = match[1];
        if (!aliases.some(([label]) => label === title) && !available.includes(title)) {
          errors.push("Card title has no icon mapping: " + title + " in " + path.relative(root, full) + ".");
        }
      }
      for (const match of source.matchAll(/iconName=["']([^"']+)["']/g)) {
        const name = match[1];
        if (!available.includes(name) && !aliases.some(([label]) => label === name)) {
          errors.push("Unregistered iconName " + name + " in " + path.relative(root, full) + ".");
        }
      }
    }
  }
}
await scan(sourceRoot);

if (errors.length) {
  console.error("Icon validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log("Icon validation passed: " + files.length + " distinct SVG assets; all aliases, card titles and static Icon references resolve.");
