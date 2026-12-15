CREATE TABLE "consultation_reasons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "consultation_reasons_name_key_unique" UNIQUE("name_key")
);
--> statement-breakpoint
CREATE TABLE "patient_discharges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"patient_id" uuid NOT NULL,
	"reasons" text[] DEFAULT '{}'::text[] NOT NULL,
	"discharged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reopened_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "patient_note_tools" (
	"note_id" uuid NOT NULL,
	"tool_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "patient_reasons" (
	"patient_id" uuid NOT NULL,
	"reason_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "therapeutic_tools" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "therapeutic_tools_name_key_unique" UNIQUE("name_key")
);
--> statement-breakpoint
ALTER TABLE "patient_notes" ALTER COLUMN "body" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "patient_notes" ADD COLUMN "reason_id" uuid;--> statement-breakpoint
ALTER TABLE "patient_discharges" ADD CONSTRAINT "patient_discharges_patient_id_users_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_note_tools" ADD CONSTRAINT "patient_note_tools_note_id_patient_notes_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."patient_notes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_note_tools" ADD CONSTRAINT "patient_note_tools_tool_id_therapeutic_tools_id_fk" FOREIGN KEY ("tool_id") REFERENCES "public"."therapeutic_tools"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_reasons" ADD CONSTRAINT "patient_reasons_patient_id_users_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_reasons" ADD CONSTRAINT "patient_reasons_reason_id_consultation_reasons_id_fk" FOREIGN KEY ("reason_id") REFERENCES "public"."consultation_reasons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "patient_discharges_patient_idx" ON "patient_discharges" USING btree ("patient_id","discharged_at");--> statement-breakpoint
CREATE UNIQUE INDEX "patient_note_tools_uq" ON "patient_note_tools" USING btree ("note_id","tool_id");--> statement-breakpoint
CREATE UNIQUE INDEX "patient_reasons_uq" ON "patient_reasons" USING btree ("patient_id","reason_id");--> statement-breakpoint
ALTER TABLE "patient_notes" ADD CONSTRAINT "patient_notes_reason_id_consultation_reasons_id_fk" FOREIGN KEY ("reason_id") REFERENCES "public"."consultation_reasons"("id") ON DELETE set null ON UPDATE no action;