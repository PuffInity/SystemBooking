import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration008CreateBookingsTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS btree_gist;
      `);

            await this.executeQuery(client, `
            DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'booking_status') THEN
            CREATE TYPE booking_status AS ENUM ('pending','confirmed','completed','cancelled','no_show');
            END IF;
            END $$;
    `);


            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS bookings (
            id               BIGSERIAL PRIMARY KEY,
            client_id        BIGINT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
            service_id       BIGINT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
            starts_at        TIMESTAMPTZ NOT NULL,
            ends_at          TIMESTAMPTZ NOT NULL,
            status           booking_status NOT NULL DEFAULT 'pending',
            source           TEXT NOT NULL DEFAULT 'web',
            price_at_booking NUMERIC(12,2) NOT NULL CHECK (price_at_booking >= 0),
            currency         TEXT NOT NULL,
            payment_status   TEXT NOT NULL DEFAULT 'unpaid',
            notes_client     TEXT,
            notes_internal   TEXT,
            created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT booking_time_chk CHECK (starts_at < ends_at)
    );`)

            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_bookings_client ON bookings(client_id);
            CREATE INDEX IF NOT EXISTS idx_bookings_service ON bookings(service_id);
            CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
            CREATE INDEX IF NOT EXISTS idx_bookings_starts_at ON bookings(starts_at);
      `);

            await this.executeQuery(client, `
            ALTER TABLE bookings
            ADD COLUMN IF NOT EXISTS time_range tstzrange
            GENERATED ALWAYS AS (tstzrange(starts_at, ends_at, '[)')) STORED;
      `)



            await this.executeQuery(client, `DO $$
            BEGIN
            IF NOT EXISTS (
            SELECT 1
            FROM pg_constraint WHERE conname = 'bookings_no_overlap_active'
            ) THEN
            ALTER TABLE bookings
            ADD CONSTRAINT bookings_no_overlap_active
            EXCLUDE USING gist (
            time_range WITH &&,
            status WITH =
            ) 
            WHERE (status IN ('pending','confirmed')); 
            END IF;
            END $$;`)



            await this.executeQuery(client, `
            CREATE OR REPLACE FUNCTION set_updated_at()
            RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
            NEW.updated_at := NOW();
            RETURN NEW;
            END $$;
      `);

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
            CREATE TRIGGER trg_bookings_updated_at
            BEFORE UPDATE ON bookings
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 008 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS bookings CASCADE;
      `);

            migrationLogger.info('Migration 008 rolled back')
        } finally {
            client.release()
        }
    }
}



