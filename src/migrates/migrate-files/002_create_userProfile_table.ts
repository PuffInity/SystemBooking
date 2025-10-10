import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration002CreateUserProfileTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS user_profiles (
            user_id          BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            full_name        TEXT NOT NULL,
            date_of_birth    DATE,
            avatar_url       TEXT,
            locale           TEXT, 
            public_handle    TEXT UNIQUE,
            bio              TEXT,
            timezone         TEXT,
            created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),                            
            updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
            DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON user_profiles;
            CREATE TRIGGER trg_user_profiles_updated_at
            BEFORE UPDATE ON user_profiles
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_user_profiles_full_name ON user_profiles(full_name);
            CREATE INDEX IF NOT EXISTS idx_user_profiles_locale ON user_profiles(locale);
      `);
            migrationLogger.info('Migration 002 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON user_profiles;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS user_profiles CASCADE;
      `);
            migrationLogger.info('Migration 002 rolled back')
        } finally {
            client.release()
        }
    }
}



