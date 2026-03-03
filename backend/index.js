import http from "http";
import PG from "pg";

const port = Number(process.env.PORT || 3000);

http.createServer(async (req, res) => {
  console.log(`Request: ${req.url}`);

  if (req.url === "/api") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json");

    let database = false;
    let userAdmin = false;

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
    } finally {
      try {
        await client.end();
      } catch (e) {}
    }

    res.writeHead(200);
    res.end(JSON.stringify({ database, userAdmin }));
  } else {
    res.writeHead(503);
    res.end("Internal Server Error");
  }
}).listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});