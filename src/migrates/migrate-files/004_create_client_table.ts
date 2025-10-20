import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration004CreateClientTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS clients (
            id              BIGSERIAL PRIMARY KEY,
            user_id         BIGINT REFERENCES users(id) ON DELETE SET NULL,
            full_name       TEXT NOT NULL,
            email           CITEXT,
            phone           TEXT,
            is_guest        BOOLEAN NOT NULL DEFAULT TRUE,
            notes_internal  TEXT,
            created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT client_contact_chk CHECK (email IS NOT NULL OR phone IS NOT NULL)
);`)


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_client_email ON clients(email);
            CREATE INDEX IF NOT EXISTS idx_clients_phone ON clients(phone);
            CREATE INDEX IF NOT EXISTS idx_clients_created_at ON clients(created_at);

            CREATE UNIQUE INDEX IF NOT EXISTS uq_clients_email_not_null
            ON clients(email)
            WHERE email IS NOT NULL;
    
            CREATE UNIQUE INDEX IF NOT EXISTS uq_clients_phone_not_null
            ON clients(phone)
            WHERE phone IS NOT NULL;
            
            CREATE UNIQUE INDEX IF NOT EXISTS uq_clients_user_id_not_null
            ON clients(user_id)
            WHERE user_id IS NOT NULL;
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
            DROP TRIGGER IF EXISTS trg_client_updated_at ON clients;
            CREATE TRIGGER trg_client_updated_at
            BEFORE UPDATE ON clients
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 004 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_client_updated_at ON clients;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS clients CASCADE;
      `);

            migrationLogger.info('Migration 004 rolled back')
        } finally {
            client.release()
        }
    }
}



