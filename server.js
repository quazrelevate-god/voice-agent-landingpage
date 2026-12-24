/**
 * Node entry point, used when the site is hosted on a Node platform
 * (Railway, Render, a VPS). Not used by `npm run dev`.
 *
 * The production build has two halves:
 *   dist/client  — the static files: HTML shell, JS, CSS, images, call audio
 *   dist/server  — a web-standard { fetch } handler that renders pages
 *
 * This serves the static half itself and hands everything else to the
 * handler. It needs no dependencies: Node has had Request and Response
 * built in since 18.
 *
 * ── HOW TO RUN IT ─────────────────────────────────────────────────────────
 *   DEPLOY_TARGET=node npm run build   (without this the build targets
 *                                       Cloudflare Workers, see vite.config)
 *   node server.js
 * PORT is read from the environment, which is how Railway assigns one.
 * ──────────────────────────────────────────────────────────────────────────
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { join, normalize, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";

const ROOT = dirname(fileURLToPath(import.meta.url));
const CLIENT = join(ROOT, "dist", "client");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const { default: app } = await import("./dist/server/server.js");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

/** The static file for a URL path, or null if there isn't one. */
function staticFile(pathname) {
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    return null; // Malformed percent-encoding.
  }
  const file = normalize(join(CLIENT, rel));
  // normalize() resolves any ".." first, so this catches attempts to climb out.
  if (file !== CLIENT && !file.startsWith(CLIENT + "\\") && !file.startsWith(CLIENT + "/")) return null;
  if (!existsSync(file)) return null;
  const stat = statSync(file);
  return stat.isFile() ? { file, size: stat.size } : null;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  // ── the static half
  if (req.method === "GET" || req.method === "HEAD") {
    const hit = staticFile(url.pathname);
    if (hit) {
      const ext = extname(hit.file).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Content-Length": hit.size,
        // Everything under /assets carries a content hash in its name, so it
        // can be cached forever. The rest is re-checked each time.
        "Cache-Control": url.pathname.startsWith("/assets/")
          ? "public, max-age=31536000, immutable"
          : "public, max-age=0, must-revalidate",
      });
      if (req.method === "HEAD") return res.end();
      return createReadStream(hit.file).pipe(res);
    }
  }

  // ── everything else is a page to render
  try {
    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      body: hasBody ? Readable.toWeb(req) : undefined,
      duplex: hasBody ? "half" : undefined,
    });

    const response = await app.fetch(request);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (!response.body) return res.end();
    Readable.fromWeb(response.body).pipe(res);
  } catch (err) {
    console.error("[server] render failed:", err);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Something went wrong rendering this page.");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[server] listening on http://${HOST}:${PORT}`);
});
