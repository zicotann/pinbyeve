import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261027082829 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "pin_order" drop constraint if exists "pin_order_status_check";`);

    this.addSql(`alter table if exists "pin_order" alter column "status" type text using ("status"::text);`);
    this.addSql(`alter table if exists "pin_order" alter column "status" set default 'pending_payment';`);
    this.addSql(`alter table if exists "pin_order" add constraint "pin_order_status_check" check("status" in ('pending_payment', 'pending_delivery_quote', 'paid', 'cancelled', 'submitted', 'payment_submitted', 'completed'));`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "pin_order" drop constraint if exists "pin_order_status_check";`);

    this.addSql(`alter table if exists "pin_order" alter column "status" type text using ("status"::text);`);
    this.addSql(`alter table if exists "pin_order" alter column "status" set default 'submitted';`);
    this.addSql(`alter table if exists "pin_order" add constraint "pin_order_status_check" check("status" in ('submitted', 'payment_submitted', 'completed', 'cancelled'));`);
  }

}
