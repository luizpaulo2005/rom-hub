CREATE TABLE "device_requests" (
	"id" uuid PRIMARY KEY,
	"userId" uuid NOT NULL,
	"model" text NOT NULL,
	"codename" text,
	"message" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"deviceId" uuid,
	"response" text,
	"reviewedBy" uuid,
	"reviewedAt" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "device_requests_userId_idx" ON "device_requests" ("userId");--> statement-breakpoint
CREATE INDEX "device_requests_status_idx" ON "device_requests" ("status");--> statement-breakpoint
ALTER TABLE "device_requests" ADD CONSTRAINT "device_requests_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "device_requests" ADD CONSTRAINT "device_requests_deviceId_devices_id_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "device_requests" ADD CONSTRAINT "device_requests_reviewedBy_user_id_fkey" FOREIGN KEY ("reviewedBy") REFERENCES "user"("id") ON DELETE SET NULL;