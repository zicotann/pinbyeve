import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261027035932 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "pin_order" drop constraint if exists "pin_order_number_unique";`);
    this.addSql(`alter table if exists "pin_customer" drop constraint if exists "pin_customer_phone_unique";`);
    this.addSql(`create table if not exists "pin_customer" ("id" text not null, "phone" text not null, "name" text not null, "default_address" text not null, "postcode" text null, "zone_id" text null, "pickup_location_id" text null, "recipient_name" text not null, "recipient_phone" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "pin_customer_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_pin_customer_phone_unique" ON "pin_customer" ("phone") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pin_customer_deleted_at" ON "pin_customer" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "pin_order" ("id" text not null, "number" text not null, "status" text check ("status" in ('submitted', 'payment_submitted', 'completed', 'cancelled')) not null default 'submitted', "customer_phone" text not null, "name" text not null, "recipient_name" text not null, "recipient_phone" text not null, "delivery_method" text not null, "zone_id" text null, "delivery_address" text not null, "pickup_location" text null, "postcode" text null, "order_date" text not null, "time_slot" text null, "line_items" jsonb not null, "subtotal" integer not null, "delivery_fee" integer null, "total" integer null, "payment_method" text not null, "receipt_url" text null, "receipt_file_id" text null, "receipt_mime_type" text null, "notes" text null, "whatsapp_message" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "pin_order_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_pin_order_number_unique" ON "pin_order" ("number") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pin_order_deleted_at" ON "pin_order" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "pin_customer" cascade;`);

    this.addSql(`drop table if exists "pin_order" cascade;`);
  }

}
