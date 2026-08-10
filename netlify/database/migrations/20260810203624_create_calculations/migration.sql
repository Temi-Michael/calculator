CREATE TABLE "calculations" (
	"id" serial PRIMARY KEY,
	"expression" text NOT NULL,
	"result" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
