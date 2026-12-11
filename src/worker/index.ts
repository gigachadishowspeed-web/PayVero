import { Hono } from "hono";
import {
  seedTransactions,
  type AuthUser,
  type CreateTransactionInput,
  type LoginInput,
  type RegisterInput,
  type Transaction,
} from "@shared/index";

export type Env = {
  Bindings: {
    ASSETS?: Fetcher;
    DB?: D1Database;
    KV?: KVNamespace;
  };
};

// In-memory store used when no D1/KV binding is configured yet.
const transactionStore: Transaction[] = seedTransactions.map((t) => ({ ...t }));
let nextTransactionId =
  transactionStore.reduce((max, t) => Math.max(max, t.id), 0) + 1;

const api = new Hono<Env>()
  .get("/health", (c) => {
    return c.json({
      status: "ok",
      service: "payvero",
      timestamp: new Date().toISOString(),
    });
  })
  .get("/transactions", (c) => {
    const sorted = [...transactionStore].sort((a, b) =>
      b.date.localeCompare(a.date),
    );
    return c.json({ transactions: sorted });
  })
  .post("/transactions", async (c) => {
    let body: Partial<CreateTransactionInput>;
    try {
      body = await c.req.json<Partial<CreateTransactionInput>>();
    } catch {
      return c.json({ error: "Invalid JSON payload." }, 400);
    }

    if (body.type !== "in" && body.type !== "out") {
      return c.json({ error: 'Transaction type must be "in" or "out".' }, 400);
    }
    if (
      typeof body.amountCents !== "number" ||
      !Number.isInteger(body.amountCents) ||
      body.amountCents <= 0
    ) {
      return c.json(
        { error: "amountCents must be a positive integer." },
        400,
      );
    }
    if (!body.category || typeof body.category !== "string") {
      return c.json({ error: "Category is required." }, 400);
    }
    if (!body.date || typeof body.date !== "string") {
      return c.json({ error: "Date is required." }, 400);
    }

    const created: Transaction = {
      id: nextTransactionId++,
      type: body.type,
      amountCents: body.amountCents,
      category: body.category.trim(),
      date: body.date.trim(),
      note: typeof body.note === "string" ? body.note.trim() : "",
    };

    transactionStore.push(created);
    return c.json({ transaction: created }, 201);
  })
  .post("/auth/login", async (c) => {
    let body: Partial<LoginInput>;
    try {
      body = await c.req.json<Partial<LoginInput>>();
    } catch {
      return c.json({ error: "Invalid JSON payload." }, 400);
    }

    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      return c.json({ error: "Email and password are required." }, 400);
    }

    const nameFromEmail = email.split("@")[0] || "Alex";
    const displayName =
      nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);

    const user: AuthUser = {
      id: "demo-user",
      name: displayName,
      email,
    };

    return c.json({ user });
  })
  .post("/auth/register", async (c) => {
    let body: Partial<RegisterInput>;
    try {
      body = await c.req.json<Partial<RegisterInput>>();
    } catch {
      return c.json({ error: "Invalid JSON payload." }, 400);
    }

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!name || !email || !password) {
      return c.json({ error: "Name, email, and password are required." }, 400);
    }
    if (password.length < 8) {
      return c.json(
        { error: "Password must be at least 8 characters long." },
        400,
      );
    }

    const user: AuthUser = {
      id: crypto.randomUUID(),
      name,
      email,
    };

    return c.json({ user }, 201);
  })
  .post("/auth/logout", (c) => {
    return c.json({ ok: true });
  })
  .all("*", (c) => {
    return c.json({ error: "Not found" }, 404);
  });

const app = new Hono<Env>();
app.route("/api", api);

// Fallback for non-API requests if routed through the Worker.
app.all("*", async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.text("Not Found", 404);
});

export type AppType = typeof api;
export default app;
