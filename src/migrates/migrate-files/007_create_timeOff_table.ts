import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration007CreateTimeOffTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS time_off (
            id          BIGSERIAL PRIMARY KEY,
            starts_at   TIMESTAMPTZ NOT NULL,
            ends_at     TIMESTAMPTZ NOT NULL,
            reason      TEXT, -- 'vacation' | 'sick' | 'closed' | 'private'
            note        TEXT,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT time_off_range_chk CHECK (starts_at < ends_at)
    );`)


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_time_off_reason ON time_off(reason);
            CREATE INDEX IF NOT EXISTS idx_time_off_start_at ON time_off(starts_at);
            CREATE INDEX IF NOT EXISTS idx_time_off_ends_at ON time_off(ends_at);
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
            DROP TRIGGER IF EXISTS trg_time_off_updated_at ON time_off;
            CREATE TRIGGER trg_time_off_updated_at
            BEFORE UPDATE ON time_off
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 007 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_time_off_updated_at ON time_off;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS time_off CASCADE;
      `);

            migrationLogger.info('Migration 007 rolled back')
        } finally {
            client.release()
        }
    }
}



