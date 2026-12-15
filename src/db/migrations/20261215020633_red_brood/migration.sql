CREATE TABLE "bugs" (
	"id" uuid PRIMARY KEY,
	"projectId" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"severity" text DEFAULT 'medium' NOT NULL,
	"foundInId" uuid,
	"fixedInId" uuid,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "release_checks" (
	"id" uuid PRIMARY KEY,
	"releaseId" uuid NOT NULL,
	"item" text NOT NULL,
	"status" text DEFAULT 'untested' NOT NULL,
	"notes" text,
	CONSTRAINT "release_checks_releaseId_item_unique" UNIQUE("releaseId","item")
);
--> statement-breakpoint
CREATE INDEX "bugs_projectId_idx" ON "bugs" ("projectId");--> statement-breakpoint
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_projectId_projects_id_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_foundInId_releases_id_fkey" FOREIGN KEY ("foundInId") REFERENCES "releases"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bugs" ADD CONSTRAINT "bugs_fixedInId_releases_id_fkey" FOREIGN KEY ("fixedInId") REFERENCES "releases"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "release_checks" ADD CONSTRAINT "release_checks_releaseId_releases_id_fkey" FOREIGN KEY ("releaseId") REFERENCES "releases"("id") ON DELETE CASCADE;