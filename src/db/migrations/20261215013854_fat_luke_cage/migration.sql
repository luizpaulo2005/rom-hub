CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY,
	"ownerId" uuid NOT NULL,
	"deviceId" uuid NOT NULL,
	"romId" uuid NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"repos" jsonb DEFAULT '[]' NOT NULL,
	"visibility" text DEFAULT 'private' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "release_files" (
	"id" uuid PRIMARY KEY,
	"releaseId" uuid NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"mirrorUrl" text,
	"sha256" text,
	"size" bigint
);
--> statement-breakpoint
CREATE TABLE "release_variants" (
	"releaseId" uuid,
	"variantId" uuid,
	CONSTRAINT "release_variants_pkey" PRIMARY KEY("releaseId","variantId")
);
--> statement-breakpoint
CREATE TABLE "releases" (
	"id" uuid PRIMARY KEY,
	"projectId" uuid NOT NULL,
	"versionTag" text NOT NULL,
	"androidVersion" text NOT NULL,
	"securityPatch" date,
	"buildDate" date NOT NULL,
	"channel" text DEFAULT 'stable' NOT NULL,
	"changelog" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "releases_projectId_versionTag_unique" UNIQUE("projectId","versionTag")
);
--> statement-breakpoint
CREATE INDEX "projects_ownerId_idx" ON "projects" ("ownerId");--> statement-breakpoint
CREATE INDEX "projects_deviceId_idx" ON "projects" ("deviceId");--> statement-breakpoint
CREATE INDEX "projects_romId_idx" ON "projects" ("romId");--> statement-breakpoint
CREATE INDEX "release_files_releaseId_idx" ON "release_files" ("releaseId");--> statement-breakpoint
CREATE INDEX "release_variants_variantId_idx" ON "release_variants" ("variantId");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_ownerId_user_id_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_deviceId_devices_id_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_romId_roms_id_fkey" FOREIGN KEY ("romId") REFERENCES "roms"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "release_files" ADD CONSTRAINT "release_files_releaseId_releases_id_fkey" FOREIGN KEY ("releaseId") REFERENCES "releases"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "release_variants" ADD CONSTRAINT "release_variants_releaseId_releases_id_fkey" FOREIGN KEY ("releaseId") REFERENCES "releases"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "release_variants" ADD CONSTRAINT "release_variants_variantId_device_variants_id_fkey" FOREIGN KEY ("variantId") REFERENCES "device_variants"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "releases" ADD CONSTRAINT "releases_projectId_projects_id_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE;