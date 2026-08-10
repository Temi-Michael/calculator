import type { Config } from "@netlify/functions";
import { desc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { calculations } from "../../db/schema.js";

const HISTORY_LIMIT = 50;

export default async (req: Request) => {
  if (req.method === "GET") {
    const rows = await db
      .select()
      .from(calculations)
      .orderBy(desc(calculations.id))
      .limit(HISTORY_LIMIT);
    return Response.json(rows);
  }

  if (req.method === "POST") {
    const { expression, result } = await req.json();
    if (typeof expression !== "string" || typeof result !== "string" || !expression || !result) {
      return Response.json({ error: "expression and result are required" }, { status: 400 });
    }
    const [inserted] = await db
      .insert(calculations)
      .values({ expression, result })
      .returning();
    return Response.json(inserted, { status: 201 });
  }

  if (req.method === "DELETE") {
    await db.delete(calculations);
    return new Response(null, { status: 204 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/calculations",
};
