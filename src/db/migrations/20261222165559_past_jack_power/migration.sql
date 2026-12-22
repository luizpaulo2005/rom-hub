CREATE TABLE "release_views" (
	"releaseId" uuid,
	"day" date,
	"visitorHash" text,
	CONSTRAINT "release_views_pkey" PRIMARY KEY("releaseId","day","visitorHash")
);
--> statement-breakpoint
ALTER TABLE "release_views" ADD CONSTRAINT "release_views_releaseId_releases_id_fkey" FOREIGN KEY ("releaseId") REFERENCES "releases"("id") ON DELETE CASCADE;