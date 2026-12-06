import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../dist", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".png": "image/png",
};
const port = Number(process.env.PORT || 4173);
const basePath = (process.env.PREVIEW_BASE_PATH || "").replace(/\/$/, "");
const server = createServer(async (req, res) => {
  try {
    const requestPath = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    if (!requestPath.startsWith(basePath + "/")) throw Error();
    const pathname = requestPath.slice(basePath.length);
    const file = resolve(
      root,
      "." + (pathname === "/" ? "/index.html" : pathname),
    );
    if (!file.startsWith(root + sep) || !(await stat(file)).isFile())
      throw Error();
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
  } catch {
    res.writeHead(404);
    res.end("404");
  }
});
server.on("error", (err) => {
  console.error(err.message);
  process.exit(1);
});
server.listen(port, "127.0.0.1", () =>
  console.log("BELLA VITA  http://127.0.0.1:" + port + basePath + "/"),
);
