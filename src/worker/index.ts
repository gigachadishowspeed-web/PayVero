import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { CreateTransactionInput, Transaction } from "@shared/index";
import { createAuth, type WorkerBindings } from "./auth";
import { ensureSchema } from "./db/init";
import * as schema from "./db/schema";

export type Env = {
  Bindings: WorkerBindings;
};

function toTransactionDto(
  row: typeof schema.transactions.$inferSelect,
): Transaction {
  return {
    id: row.id,
    type: row.type === "in" ? "in" : "out",
    amountCents: row.amountCents,
    category: row.category,
    date: row.date,
    note: row.note,
  };
}

const api = new Hono<Env>();

api.use("*", async (c, next) => {
  if (!c.env.DB) {
    return c.json(
      { error: "D1 database binding (DB) is not configured." },
      500,
    );
  }
  await ensureSchema(c.env.DB);
  await next();
});

api.get("/health", (c) => {
  return c.json({
    status: "ok",
    service: "payvero",
    database: "d1",
    timestamp: new Date().toISOString(),
  });
});

api.on(["GET", "POST", "OPTIONS"], "/auth/*", (c) => {
  const auth = createAuth(c.env, c.req.url);
  return auth.handler(c.req.raw);
});

api.get("/transactions", async (c) => {
  const auth = createAuth(c.env, c.req.url);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const db = drizzle(c.env.DB, { schema });
  const rows = await db
    .select()
    .from(schema.transactions)
    .where(eq(schema.transactions.userId, session.user.id))
    .orderBy(desc(schema.transactions.date), desc(schema.transactions.id));

  return c.json({ transactions: rows.map(toTransactionDto) });
});

api.post("/transactions", async (c) => {
  const auth = createAuth(c.env, c.req.url);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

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
    return c.json({ error: "amountCents must be a positive integer." }, 400);
  }
  if (!body.category || typeof body.category !== "string" || !body.category.trim()) {
    return c.json({ error: "Category is required." }, 400);
  }
  if (!body.date || typeof body.date !== "string" || !body.date.trim()) {
    return c.json({ error: "Date is required." }, 400);
  }

  const db = drizzle(c.env.DB, { schema });
  const [created] = await db
    .insert(schema.transactions)
    .values({
      userId: session.user.id,
      type: body.type,
      amountCents: body.amountCents,
      category: body.category.trim(),
      date: body.date.trim(),
      note: typeof body.note === "string" ? body.note.trim() : "",
      createdAt: new Date(),
    })
    .returning();

  return c.json({ transaction: toTransactionDto(created) }, 201);
});

api.delete("/transactions/:id", async (c) => {
  const auth = createAuth(c.env, c.req.url);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "Invalid transaction id." }, 400);
  }

  const db = drizzle(c.env.DB, { schema });
  const deleted = await db
    .delete(schema.transactions)
    .where(
      and(
        eq(schema.transactions.id, id),
        eq(schema.transactions.userId, session.user.id),
      ),
    )
    .returning({ id: schema.transactions.id });

  if (deleted.length === 0) {
    return c.json({ error: "Transaction not found." }, 404);
  }

  return c.json({ ok: true });
});

api.all("*", (c) => {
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
