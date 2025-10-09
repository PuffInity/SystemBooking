import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration006CreateWorkingHoursTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS working_hours (
            id          BIGSERIAL PRIMARY KEY,
            weekday     SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
            start_time  TIME NOT NULL,
            end_time    TIME NOT NULL,
            is_active   BOOLEAN NOT NULL DEFAULT TRUE,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT working_hours_time_chk CHECK (start_time < end_time)
    );`)


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_working_hours_startTime ON working_hours(start_time);
            CREATE INDEX IF NOT EXISTS idx_working_hours_endTime ON working_hours(end_time);
            CREATE INDEX IF NOT EXISTS idx_working_hours_weekday ON working_hours(weekday);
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
            DROP TRIGGER IF EXISTS trg_working_hours_updated_at ON working_hours;
            CREATE TRIGGER trg_working_hours_updated_at
            BEFORE UPDATE ON working_hours
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 006 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_working_hours_updated_at ON working_hours;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS working_hours CASCADE;
      `);

            migrationLogger.info('Migration 006 rolled back')
        } finally {
            client.release()
        }
    }
}



