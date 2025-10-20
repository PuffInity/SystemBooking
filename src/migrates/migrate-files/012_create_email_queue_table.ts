import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration012CreateEmailQueueTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'email_status') THEN
            CREATE TYPE email_status AS ENUM ('scheduled','sent','failed','cancelled');
            END IF;
            END $$;
     `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS email_queue (
            id             BIGSERIAL PRIMARY KEY,
            to_email       CITEXT NOT NULL,
            template_code  TEXT NOT NULL REFERENCES email_templates(code) ON DELETE RESTRICT,
            context_json   JSONB NOT NULL DEFAULT '{}'::jsonb,
            scheduled_at   TIMESTAMPTZ,
            sent_at        TIMESTAMPTZ,
            status         email_status NOT NULL DEFAULT 'scheduled',
            error_message  TEXT,
            booking_id     BIGINT REFERENCES bookings(id) ON DELETE SET NULL,
            client_id      BIGINT REFERENCES clients(id) ON DELETE SET NULL,
            created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`)



            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_email_queue_to_email ON email_queue(to_email);
            CREATE INDEX IF NOT EXISTS idx_email_queue_status_scheduled ON email_queue(status, scheduled_at);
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
            DROP TRIGGER IF EXISTS trg_email_queue_updated_at ON email_queue;
            CREATE TRIGGER trg_email_queue_updated_at
            BEFORE UPDATE ON email_queue 
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 012 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_email_queue_updated_at ON email_queue;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS email_queue CASCADE;
      `);

            migrationLogger.info('Migration 012 rolled back')
        } finally {
            client.release()
        }
    }
}



