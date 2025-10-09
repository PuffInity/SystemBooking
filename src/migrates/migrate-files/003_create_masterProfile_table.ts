import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration003CreateMasterProfileTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS master_profile (
            id                 SMALLINT PRIMARY KEY CHECK (id = 1), 
            user_id            BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
            display_name       TEXT NOT NULL,
            about_markdown     TEXT,
            public_page_slug   TEXT NOT NULL UNIQUE, 
            address            TEXT,
            phone_public       TEXT,
            min_notice_minutes INTEGER NOT NULL DEFAULT 120 CHECK (min_notice_minutes >= 0),
            booking_window_days INTEGER NOT NULL DEFAULT 60 CHECK (booking_window_days >= 0),
            buffer_before_min  INTEGER NOT NULL DEFAULT 0 CHECK (buffer_before_min >= 0),
            buffer_after_min   INTEGER NOT NULL DEFAULT 0 CHECK (buffer_after_min >= 0),
            is_active          BOOLEAN NOT NULL DEFAULT TRUE
            created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),                            
            updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    );`)


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_master_profiles_display_name ON master_profile(display_name);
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
            DROP TRIGGER IF EXISTS trg_master_profile_updated_at ON master_profile;
            CREATE TRIGGER trg_master_profile_updated_at
            BEFORE UPDATE ON master_profile
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            await this.executeQuery(client, `
            CREATE OR REPLACE FUNCTION ensure_master_role()
            RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
            PERFORM 1 FROM users WHERE id = NEW.user_id AND role = 'master';
            IF NOT FOUND THEN
            RAISE EXCEPTION 'user_id % must have role=master', NEW.user_id;
            END IF;
            RETURN NEW;
            END $$;
      `);

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_master_profile_role ON master_profile;
            CREATE TRIGGER trg_master_profile_role
            BEFORE INSERT OR UPDATE ON master_profile
            FOR EACH ROW
            EXECUTE FUNCTION ensure_master_role();
      `);
            migrationLogger.info('Migration 003 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_master_profile_role ON master_profile;
      `);
            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_master_profile_updated_at ON master_profile;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS master_profile CASCADE;
      `);

            await this.executeQuery(client, `
            DROP FUNCTION IF EXISTS ensure_master_role();
      `);
            migrationLogger.info('Migration 003 rolled back')
        } finally {
            client.release()
        }
    }
}



