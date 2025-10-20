import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration001CreateUserTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {
            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
            CREATE TYPE user_role AS ENUM ('admin', 'master', 'client');
            END IF;
            END $$;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS users (
            id               BIGSERIAL PRIMARY KEY,
            email            CITEXT UNIQUE,
            phone            TEXT,
            password_hash    TEXT,
            role             user_role NOT NULL,
            is_active        BOOLEAN NOT NULL DEFAULT TRUE,
            email_verified_at TIMESTAMPTZ,
            last_login_at    TIMESTAMPTZ,
            created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()                                                   
            )`)

            await this.executeQuery(client, `
                CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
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
            DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
            CREATE TRIGGER trg_users_updated_at
            BEFORE UPDATE ON users
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 001 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {
            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS users CASCADE;
      `);

            await this.executeQuery(client, `
            DROP FUNCTION IF EXISTS set_updated_at();
      `)

            await this.executeQuery(client, `
            DO $$
            BEGIN
            IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
            DROP TYPE user_role;
            END IF;
            END $$;
      `);
            migrationLogger.info('Migration 001 rolled back')
        } finally {
            client.release()
        }
    }
}



