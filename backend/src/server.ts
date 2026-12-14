import express from "express"
import { getMessage } from "./message.ts"
import { prisma } from "./db.ts"
import "dotenv/config";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";

const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: getMessage()
  });
});

app.get("/api/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      database: "connected"
    });
  } catch {
    res.status(503).json({
      database: "unavailable"
    });
  }
});

app.post("/api/probe", async (req, res) => {
  const message = req.body?.message;

  if (typeof message !== "string" || !message.trim()) {
    res.status(400).json({
      error: "message is required"
    });
    return;
  }

  const probe = await prisma.probe.create({
    data: { message }
  });

  res.status(201).json(probe);
});

app.get("/api/probe/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const probe = await prisma.probe.findUnique({
    where: { id }
  });

  res.status(probe ? 200 : 404).json(probe);
});

const secret = process.env.SESSION_SECRET;

if (!secret) {
  throw new Error("SESSION_SECRET is required");
}

const secureCookie = process.env.SECURE_COOKIE === "true";

if (secureCookie) {
  app.set("trust proxy", 2);
}

const PgSessionStore = connectPgSimple(session);

const sessionPool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
});

app.use(
  session({
    name: "lab.sid",

    store: new PgSessionStore({
      pool: sessionPool,
      tableName: "sessions",
      createTableIfMissing: false
    }),

    secret,
    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000
    }
  })
);

app.post("/api/session", (req, res) => {
  req.session.counter =
    (req.session.counter ?? 0) + 1;

  res.json({
    counter: req.session.counter,
    secure: req.secure
  });
});

app.get("/api/session", (req, res) => {
  res.json({
    counter: req.session.counter ?? 0
  });
});

app.listen(3000, "0.0.0.0", () => {
  console.log("Server running on port 3000");
});