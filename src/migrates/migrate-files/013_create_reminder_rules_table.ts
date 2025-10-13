import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration013CreateReminderRulesTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'reminder_code') THEN
            CREATE TYPE reminder_code AS ENUM ('One-Month','One-Week','24-Hours','6-Hours','2-Hours');
            END IF;
            END $$;
     `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS reminder_rules (
            id             BIGSERIAL PRIMARY KEY,
            code           reminder_code UNIQUE NOT NULL,
            offset_minutes INTEGER NOT NULL CHECK (offset_minutes < 0),    
            template_code  TEXT NOT NULL REFERENCES email_templates(code) ON DELETE RESTRICT,
            is_enabled     BOOLEAN NOT NULL DEFAULT TRUE,
            updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`)



            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_reminder_rules_code           ON reminder_rules(code);
            CREATE INDEX IF NOT EXISTS idx_reminder_rules_offset_minutes ON reminder_rules(offset_minutes);
            CREATE INDEX IF NOT EXISTS idx_reminder_rules_is_enabled     ON reminder_rules(is_enabled);
            `)

            await this.executeQuery(client, `
            CREATE OR REPLACE FUNCTION set_updated_at()
            RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
            NEW.updated_at := NOW();
            RETURN NEW;
            END $$;
      `);

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_reminder_rules_updated_at ON reminder_rules;
            CREATE TRIGGER trg_reminder_rules_updated_at
            BEFORE UPDATE ON reminder_rules
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 013 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_reminder_rules_updated_at ON reminder_rules;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS reminder_rules CASCADE;
      `);

            migrationLogger.info('Migration 013 rolled back')
        } finally {
            client.release()
        }
    }
}



