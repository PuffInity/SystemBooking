import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration005CreateServicesTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS services (
            id                BIGSERIAL PRIMARY KEY,
            name              TEXT NOT NULL,
            description       TEXT,
            duration_min      INTEGER NOT NULL CHECK (duration_min > 0),
            price             NUMERIC(12,2) NOT NULL CHECK (price >= 0),
            currency          TEXT NOT NULL,
            category          TEXT,
            is_active         BOOLEAN NOT NULL DEFAULT TRUE,
            created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`)


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_service_isActive ON services(is_active);
            CREATE INDEX IF NOT EXISTS idx_service_category ON services(category);
      `);

            await this.executeQuery(client, `
            CREATE OR REPLACE FUNCTION set_updated_at()
            RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
            NEW.updated_at := NOW();
            RETURN NEW;
            END $$;
      `);

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_services_updated_at ON services;
            CREATE TRIGGER trg_services_updated_at
            BEFORE UPDATE ON services
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 005 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_services_updated_at ON services;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS services CASCADE;
      `);

            migrationLogger.info('Migration 005 rolled back')
        } finally {
            client.release()
        }
    }
}



