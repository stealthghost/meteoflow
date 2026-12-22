import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const port = Number(process.env.PORT || 8080);
const apiPort = port + 1;
const files = new Map();
for (const [file, type] of Object.entries({
  "index.html": "text/html",
  "app.js": "text/javascript",
  "style.css": "text/css",
  "dm.ttf": "font/ttf",
  "clouds.webp": "image/webp",
  "OFL.txt": "text/plain",
})) {
  files.set(file === "index.html" ? "/" : "/" + file, {
    type,
    body: readFileSync("public/" + file),
  });
}

const backendUrl = process.env.BACKEND_URL || `http://127.0.0.1:${apiPort}`;
let backend;
if (!process.env.BACKEND_URL) {
  backend = spawn(
    "java",
    [
      "-jar",
      "target/meteoflow-1.0.jar",
      "--server.address=127.0.0.1",
      "--server.port=" + apiPort,
    ],
    { stdio: "inherit" },
  );
  backend.once("exit", (code) => process.exit(code ?? 1));
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, () => backend.kill());
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method !== "GET" && req.method !== "HEAD")
      return res.writeHead(405).end();
    const file = files.get(url.pathname);
    if (file)
      return res.writeHead(200, { "Content-Type": file.type }).end(file.body);
    if (!["/api/forecast", "/api/search"].includes(url.pathname))
      return res.writeHead(404).end();
    const upstream = await fetch(
      new URL(url.pathname.slice(4) + url.search, backendUrl),
      { signal: AbortSignal.timeout(15000) },
    );
    const body = await upstream.text();
    res
      .writeHead(upstream.status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Fetch-Id": upstream.headers.get("X-Fetch-Id") || "",
      })
      .end(body);
  } catch {
    res
      .writeHead(502, { "Content-Type": "application/json" })
      .end('{"error":"Service unavailable"}');
  }
});
server.on("error", (error) => {
  console.error(error);
  if (backend) backend.kill();
  else process.exit(1);
});
server.listen(port, "0.0.0.0");
