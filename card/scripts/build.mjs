import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const outdir = fileURLToPath(new URL("../../custom_components/jumbo/frontend/", import.meta.url));

/** @type {import("esbuild").BuildOptions} */
export const options = {
  absWorkingDir: root,
  // The panel bundle is loaded only when the panel opens; both define the shared elements.
  entryPoints: [
    { in: "src/index.ts", out: "jumbo-card" },
    { in: "src/panel.ts", out: "jumbo-panel" },
  ],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  legalComments: "none",
  charset: "utf8",
  outdir,
};

if (import.meta.url === new URL(process.argv[1], "file://").href) {
  if (process.argv.includes("--watch")) {
    const context = await esbuild.context({ ...options, logLevel: "info" });
    await context.watch();
  } else {
    await esbuild.build({ ...options, logLevel: "info" });
  }
}
