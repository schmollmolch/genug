// Assembles .vercel/output (Build Output API v3): static frontend, api/*.func
// serverless functions, and config.json routes. Run by the root build script.
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, ".vercel", "output");

await rm(outDir, { recursive: true, force: true });
await mkdir(path.join(outDir, "static"), { recursive: true });
await cp(path.join(root, "dist"), path.join(outDir, "static"), {
  recursive: true
});

const apiDir = path.join(root, "api");
const entries = await readdir(apiDir, { withFileTypes: true });
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const funcDir = path.join(outDir, "functions", "api", `${entry.name}.func`);
  await mkdir(funcDir, { recursive: true });
  await build({
    entryPoints: [path.join(apiDir, entry.name, "index.ts")],
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node22",
    outfile: path.join(funcDir, "index.js"),
    logLevel: "warning"
  });
  await writeFile(
    path.join(funcDir, ".vc-config.json"),
    JSON.stringify({
      runtime: "nodejs22.x",
      handler: "index.js",
      launcherType: "Nodejs",
      shouldAddHelpers: true
    })
  );
}

await writeFile(
  path.join(outDir, "config.json"),
  JSON.stringify({
    version: 3,
    routes: [
      { src: "^/api/([^/]+)/([^/?]+)/?$", dest: "/api/$1?id=$2" },
      { handle: "filesystem" },
      { src: "^/(.*)$", dest: "/index.html" }
    ]
  })
);
