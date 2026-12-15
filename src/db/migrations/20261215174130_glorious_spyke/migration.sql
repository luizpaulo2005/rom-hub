CREATE TABLE "maintainer_requests" (
	"id" uuid PRIMARY KEY,
	"userId" uuid NOT NULL,
	"message" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"response" text,
	"reviewedBy" uuid,
	"reviewedAt" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "maintainer_requests_userId_idx" ON "maintainer_requests" ("userId");--> statement-breakpoint
CREATE INDEX "maintainer_requests_status_idx" ON "maintainer_requests" ("status");--> statement-breakpoint
ALTER TABLE "maintainer_requests" ADD CONSTRAINT "maintainer_requests_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "maintainer_requests" ADD CONSTRAINT "maintainer_requests_reviewedBy_user_id_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "user"("id") ON DELETE SET NULL;