const http = require("http");
const https = require("https");

const ORIGIN = new URL("https://diva.taile2a7d0.ts.net:8443");
const PORT = process.env.PORT || 10000;

const server = http.createServer((req, res) => {
  let target;
  try {
    target = new URL(req.url, ORIGIN);
  } catch (e) {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }
  const headers = { ...req.headers, host: ORIGIN.host };
  headers["x-forwarded-host"] = req.headers["x-forwarded-host"] || req.headers.host || "";
  headers["x-forwarded-proto"] = req.headers["x-forwarded-proto"] || "https";
  const preq = https.request(target, { method: req.method, headers }, (pres) => {
    res.writeHead(pres.statusCode || 502, pres.headers);
    pres.pipe(res);
  });
  preq.on("error", (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { "content-type": "text/plain" });
    }
    res.end("Bad gateway");
  });
  req.pipe(preq);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Proxy listening on " + PORT + " -> " + ORIGIN.origin);
});
