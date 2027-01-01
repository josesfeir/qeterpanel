ALTER TABLE "organization" ADD COLUMN "tree_steps" text[] DEFAULT ARRAY[]::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "organization" ADD COLUMN "tree_hidden" boolean DEFAULT false NOT NULL;