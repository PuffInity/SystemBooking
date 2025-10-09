import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration011CreateEmailTemplatesTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'email_code') THEN
            CREATE TYPE email_code AS ENUM ('24-hours','2-hours','Complete','register','book','cancel');
            END IF;
            END $$;
    `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS email_templates (
            id             BIGSERIAL PRIMARY KEY,
            code           email_code UNIQUE NOT NULL, 
            subject        TEXT NOT NULL,
            body_markdown  TEXT NOT NULL,
            is_active      BOOLEAN NOT NULL DEFAULT TRUE,
            updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`)

            await this.executeQuery(client, `
            CREATE OR REPLACE FUNCTION set_updated_at()
            RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
            NEW.updated_at := NOW();
            RETURN NEW;
            END $$;
      `);

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_email_templates_updated_at ON email_templates;
            CREATE TRIGGER trg_email_templates_updated_at
            BEFORE UPDATE ON email_templates 
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 011 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_email_templates_updated_at ON email_templates;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS email_templates CASCADE;
      `);

            migrationLogger.info('Migration 011 rolled back')
        } finally {
            client.release()
        }
    }
}



