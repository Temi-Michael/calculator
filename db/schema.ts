import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const calculations = pgTable("calculations", {
  id: serial().primaryKey(),
  expression: text().notNull(),
  result: text().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
