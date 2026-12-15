CREATE TABLE "notices" (
	"id" uuid PRIMARY KEY,
	"title" text NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"severity" text DEFAULT 'info' NOT NULL,
	"startsAt" timestamp with time zone DEFAULT now() NOT NULL,
	"endsAt" timestamp with time zone,
	"pinned" boolean DEFAULT false NOT NULL,
	"createdBy" uuid,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "notices_startsAt_endsAt_idx" ON "notices" ("startsAt","endsAt");--> statement-breakpoint
ALTER TABLE "notices" ADD CONSTRAINT "notices_createdBy_user_id_fkey" FOREIGN KEY ("createdBy") REFERENCES "user"("id") ON DELETE SET NULL;