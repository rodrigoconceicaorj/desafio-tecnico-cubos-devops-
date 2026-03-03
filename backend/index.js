import http from "http";
import PG from "pg";
import { randomUUID } from "crypto"; // helper de log 
const port = Number(process.env.PORT || 3000);

//teste v1 com impementação de logs
function logRequest({ level = "info", method, url, statusCode, durationMs, requestId }) {
  const log = {
    timestamp: new Date().toISOString(),
    level,
    method,
    path: url,
    status_code: statusCode,
    duration_ms: durationMs,
    request_id: requestId,
  };
  console.log(JSON.stringify(log));
}


http.createServer(async (req, res) => {
  const start = Date.now();
  const incomingRequestId = req.headers["x-request-id"];
  const requestId =
    typeof incomingRequestId === "string" && incomingRequestId.length > 0
      ? incomingRequestId
      : randomUUID();
  res.setHeader("X-Request-Id", requestId);

  console.log(`Request: ${req.url}`); // você pode depois remover ou manter só o JSON

  const { pathname } = new URL(req.url ?? "/", "http://localhost");

  if (pathname === "/health") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json");

    let statusCode = 200;
    let body = { status: "ok", db: "up" };

    const client = new PG.Client({
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
    });

    try {
      await client.connect();
      await client.query("SELECT 1");
    } catch (error) {
      console.error("Erro no healthcheck do banco:", error);
      statusCode = 503;
      body = { status: "degraded", db: "down" };
    } finally {
      try {
        await client.end();
      } catch (e) {}
    }

    res.writeHead(statusCode);
    res.end(JSON.stringify(body));

    const durationMs = Date.now() - start;
    logRequest({
      method: req.method,
      url: req.url,
      statusCode,
      durationMs,
      requestId,
    });

    return;
  }


  if (pathname === "/api") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json");

    let database = false;
    let userAdmin = false;
    let statusCode = 200;
    

    const client = new PG.Client({
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
    });

    try {
      await client.connect();
      database = true;
      const result = await client.query("SELECT role FROM users LIMIT 1");
      userAdmin = result.rows[0]?.role === "admin";
    } catch (error) {
      console.error("Erro ao acessar o banco:", error);
      statusCode = 503;
    } finally {
      try {
        await client.end();
      } catch (e) {}
    }

    if (!database) {
      statusCode = 503;
    }

    res.writeHead(statusCode);
    res.end(JSON.stringify({ database, userAdmin }));

    const durationMs = Date.now() - start;
    logRequest({
      method: req.method,
      url: req.url,
      statusCode,
      durationMs,
      requestId,
    });
  } else {
    const statusCode = 503;
    res.writeHead(statusCode);
    res.end("Internal Server Error");

    const durationMs = Date.now() - start;
    logRequest({
      method: req.method,
      url: req.url,
      statusCode,
      durationMs,
      requestId,
    });
  }
}).listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});