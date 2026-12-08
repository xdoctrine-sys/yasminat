import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261208124558 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "ai_render" drop constraint if exists "ai_render_cache_key_unique";`);
    this.addSql(`alter table if exists "ai_model" drop constraint if exists "ai_model_provider_model_id_unique";`);
    this.addSql(`create table if not exists "ai_model" ("id" text not null, "provider" text not null, "model_id" text not null, "name" text not null, "description" text null, "input_modalities" jsonb null, "output_modalities" jsonb null, "pricing" jsonb null, "est_usd_per_image" real null, "available" boolean not null default true, "synced_at" timestamptz not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "ai_model_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_ai_model_deleted_at" ON "ai_model" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_ai_model_provider_model_id_unique" ON "ai_model" ("provider", "model_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "ai_render" ("id" text not null, "recipe" text check ("recipe" in ('pot_fusion', 'studio')) not null, "cache_key" text not null, "status" text check ("status" in ('queued', 'running', 'done', 'failed')) not null default 'queued', "visibility" text check ("visibility" in ('private', 'pending', 'public', 'rejected')) not null default 'private', "owner_customer_id" text null, "consent_at" timestamptz null, "scene_file_key" text null, "placement" jsonb null, "file_key" text null, "file_url" text null, "provider" text not null, "model" text not null, "prompt_version" text not null, "cost_usd" real null, "attempts" integer not null default 0, "error" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "ai_render_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_ai_render_deleted_at" ON "ai_render" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_ai_render_cache_key_unique" ON "ai_render" ("cache_key") WHERE status != 'failed' AND deleted_at IS NULL;`);

    this.addSql(`create table if not exists "ai_render_item" ("id" text not null, "product_id" text not null, "variant_id" text null, "option_value" text null, "position" integer not null default 0, "render_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "ai_render_item_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_ai_render_item_render_id" ON "ai_render_item" ("render_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_ai_render_item_deleted_at" ON "ai_render_item" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_ai_render_item_variant_id" ON "ai_render_item" ("variant_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_ai_render_item_product_id" ON "ai_render_item" ("product_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "ai_setting" ("id" text not null, "enabled" boolean not null default false, "provider" text not null default 'openrouter', "model" text null, "resolution" text not null default '1K', "daily_budget_usd" real not null default 5, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "ai_setting_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_ai_setting_deleted_at" ON "ai_setting" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "ai_render_item" add constraint "ai_render_item_render_id_foreign" foreign key ("render_id") references "ai_render" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "ai_render_item" drop constraint if exists "ai_render_item_render_id_foreign";`);

    this.addSql(`drop table if exists "ai_model" cascade;`);

    this.addSql(`drop table if exists "ai_render" cascade;`);

    this.addSql(`drop table if exists "ai_render_item" cascade;`);

    this.addSql(`drop table if exists "ai_setting" cascade;`);
  }

}
