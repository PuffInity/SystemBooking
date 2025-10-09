import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration009CreateBookingStatusHistoryTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status') THEN
            CREATE TYPE payment_status AS ENUM ('pending','paid','failed','refunded','cancelled');
            END IF;
            END $$;
            `)

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS payments (
            id                BIGSERIAL PRIMARY KEY,
            booking_id        BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
            provider          TEXT NOT NULL,
            provider_txn_id   TEXT,
            amount            NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
            currency          TEXT NOT NULL,
            status            payment_status NOT NULL DEFAULT 'pending',
            paid_at           TIMESTAMPTZ,
            created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
      `);


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
            CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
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
            DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
            CREATE TRIGGER trg_payments_updated_at
            BEFORE UPDATE ON payments
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);


            migrationLogger.info('Migration 010 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {
            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
      `)

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS payments CASCADE;
      `);

            migrationLogger.info('Migration 010 rolled back')
        } finally {
            client.release()
        }
    }
}



