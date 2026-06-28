import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as esbuild } from "esbuild";
import { rm } from "node:fs/promises";

globalThis.require = createRequire(import.meta.url);

const artifactDir = path.dirname(fileURLToPath(import.meta.url));
const apiDir = path.resolve(artifactDir, "../../api");

async function buildVercel() {
  await rm(apiDir, { recursive: true, force: true });
  await import("node:fs").then(fs => fs.mkdirSync(apiDir, { recursive: true }));

  await esbuild({
    entryPoints: [path.resolve(artifactDir, "src/vercel-entry.ts")],
    platform: "node",
    bundle: true,
    format: "esm",
    outfile: path.resolve(apiDir, "index.mjs"),
    logLevel: "info",
    sourcemap: false,
    minify: false,
    external: ["pg-native"],
    banner: {
      js: `import { createRequire as __bannerCrReq } from 'node:module';
import __bannerPath from 'node:path';
import __bannerUrl from 'node:url';
globalThis.require = __bannerCrReq(import.meta.url);
globalThis.__filename = __bannerUrl.fileURLToPath(import.meta.url);
globalThis.__dirname = __bannerPath.dirname(globalThis.__filename);
    `,
    },
  });
}

buildVercel().catch((err) => {
  console.error(err);
  process.exit(1);
});
