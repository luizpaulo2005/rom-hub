CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY,
	"type" text NOT NULL,
	"actorId" uuid,
	"projectId" uuid NOT NULL,
	"releaseId" uuid,
	"data" jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "publishedAt" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "releases" ADD COLUMN "publishedAt" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "activities_createdAt_idx" ON "activities" ("createdAt");--> statement-breakpoint
CREATE INDEX "activities_projectId_idx" ON "activities" ("projectId");--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_actorId_user_id_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_projectId_projects_id_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_releaseId_releases_id_fkey" FOREIGN KEY ("releaseId") REFERENCES "releases"("id") ON DELETE CASCADE;