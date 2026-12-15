CREATE TABLE "bug_reports" (
	"id" uuid PRIMARY KEY,
	"reporterId" uuid,
	"releaseId" uuid NOT NULL,
	"variantId" uuid,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"bugId" uuid,
	"rejectionReason" text,
	"reviewedAt" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bugs" ADD COLUMN "sourceCommentId" uuid;--> statement-breakpoint
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_sourceCommentId_unique" UNIQUE("sourceCommentId");--> statement-breakpoint
CREATE INDEX "bug_reports_reporterId_createdAt_idx" ON "bug_reports" ("reporterId","createdAt");--> statement-breakpoint
CREATE INDEX "bug_reports_releaseId_idx" ON "bug_reports" ("releaseId");--> statement-breakpoint
CREATE INDEX "bug_reports_bugId_idx" ON "bug_reports" ("bugId");--> statement-breakpoint
ALTER TABLE "bug_reports" ADD CONSTRAINT "bug_reports_reporterId_user_id_fkey" FOREIGN KEY ("reporterId") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bug_reports" ADD CONSTRAINT "bug_reports_releaseId_releases_id_fkey" FOREIGN KEY ("releaseId") REFERENCES "releases"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bug_reports" ADD CONSTRAINT "bug_reports_variantId_device_variants_id_fkey" FOREIGN KEY ("variantId") REFERENCES "device_variants"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bug_reports" ADD CONSTRAINT "bug_reports_bugId_bugs_id_fkey" FOREIGN KEY ("bugId") REFERENCES "bugs"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_sourceCommentId_comments_id_fkey" FOREIGN KEY ("sourceCommentId") REFERENCES "comments"("id") ON DELETE SET NULL;