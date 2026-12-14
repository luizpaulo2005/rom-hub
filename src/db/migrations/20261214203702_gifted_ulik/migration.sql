CREATE TABLE "brands" (
	"id" uuid PRIMARY KEY,
	"approvalStatus" text DEFAULT 'pending' NOT NULL,
	"submittedBy" uuid,
	"reviewedBy" uuid,
	"reviewedAt" timestamp with time zone,
	"rejectionReason" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL UNIQUE,
	"slug" text NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE "device_variants" (
	"id" uuid PRIMARY KEY,
	"approvalStatus" text DEFAULT 'pending' NOT NULL,
	"submittedBy" uuid,
	"reviewedBy" uuid,
	"reviewedAt" timestamp with time zone,
	"rejectionReason" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"deviceId" uuid NOT NULL,
	"model" text NOT NULL,
	"region" text,
	"notes" text,
	CONSTRAINT "device_variants_deviceId_model_unique" UNIQUE("deviceId","model")
);
--> statement-breakpoint
CREATE TABLE "devices" (
	"id" uuid PRIMARY KEY,
	"approvalStatus" text DEFAULT 'pending' NOT NULL,
	"submittedBy" uuid,
	"reviewedBy" uuid,
	"reviewedAt" timestamp with time zone,
	"rejectionReason" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"brandId" uuid NOT NULL,
	"marketName" text NOT NULL,
	"codename" text NOT NULL UNIQUE,
	"soc" text,
	"releaseYear" integer,
	"launchAndroid" text,
	"lastOfficialAndroid" text,
	"specs" jsonb DEFAULT '[]' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "roms" (
	"id" uuid PRIMARY KEY,
	"approvalStatus" text DEFAULT 'pending' NOT NULL,
	"submittedBy" uuid,
	"reviewedBy" uuid,
	"reviewedAt" timestamp with time zone,
	"rejectionReason" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL UNIQUE,
	"slug" text NOT NULL UNIQUE,
	"website" text,
	"sourceRepo" text,
	"status" text DEFAULT 'active' NOT NULL
);
--> statement-breakpoint
CREATE INDEX "device_variants_deviceId_idx" ON "device_variants" ("deviceId");--> statement-breakpoint
CREATE INDEX "devices_brandId_idx" ON "devices" ("brandId");--> statement-breakpoint
ALTER TABLE "brands" ADD CONSTRAINT "brands_submittedBy_user_id_fkey" FOREIGN KEY ("submittedBy") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "brands" ADD CONSTRAINT "brands_reviewedBy_user_id_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "device_variants" ADD CONSTRAINT "device_variants_submittedBy_user_id_fkey" FOREIGN KEY ("submittedBy") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "device_variants" ADD CONSTRAINT "device_variants_reviewedBy_user_id_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "device_variants" ADD CONSTRAINT "device_variants_deviceId_devices_id_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "devices" ADD CONSTRAINT "devices_submittedBy_user_id_fkey" FOREIGN KEY ("submittedBy") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "devices" ADD CONSTRAINT "devices_reviewedBy_user_id_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "devices" ADD CONSTRAINT "devices_brandId_brands_id_fkey" FOREIGN KEY ("brandId") REFERENCES "brands"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "roms" ADD CONSTRAINT "roms_submittedBy_user_id_fkey" FOREIGN KEY ("submittedBy") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "roms" ADD CONSTRAINT "roms_reviewedBy_user_id_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "user"("id") ON DELETE SET NULL;