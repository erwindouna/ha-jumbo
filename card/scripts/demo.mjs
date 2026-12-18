import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));

/** Serve the demo page; the bundle is rebuilt on every request. */
export async function serveDemo(port = 0) {
  const context = await esbuild.context({
    absWorkingDir: root,
    entryPoints: ["demo/demo.ts", "demo/panel-demo.ts"],
    bundle: true,
    format: "esm",
    target: "es2022",
    sourcemap: true,
    outdir: "demo/dist",
  });
  const server = await context.serve({ servedir: "demo", host: "127.0.0.1", port });
  return {
    url: `http://127.0.0.1:${server.port}/`,
    stop: () => context.dispose(),
  };
}

if (import.meta.url === new URL(process.argv[1], "file://").href) {
  const { url } = await serveDemo(Number(process.env.PORT ?? 5180));
  console.log(`Jumbo card demo: ${url}`);
  console.log(`Jumbo panel demo: ${url}panel.html`);
}
