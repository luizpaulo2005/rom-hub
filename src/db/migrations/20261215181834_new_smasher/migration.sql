CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY,
	"actorId" uuid,
	"action" text NOT NULL,
	"targetId" uuid,
	"summary" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "audit_logs_actorId_idx" ON "audit_logs" ("actorId");--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actorId_user_id_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE SET NULL;