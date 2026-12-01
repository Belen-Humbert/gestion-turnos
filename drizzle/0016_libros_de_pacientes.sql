ALTER TABLE "library_books" ADD COLUMN "owner_id" uuid;--> statement-breakpoint
ALTER TABLE "library_books" ADD COLUMN "hidden_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "library_books" ADD CONSTRAINT "library_books_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "library_books_owner_idx" ON "library_books" USING btree ("owner_id");