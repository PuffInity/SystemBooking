import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration009CreateBookingStatusHistoryTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
      try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);

            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS booking_status_history (
            id                   BIGSERIAL PRIMARY KEY,
            booking_id           BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
            from_status          booking_status,
            to_status            booking_status NOT NULL,
            changed_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            changed_by_user_id   BIGINT REFERENCES users(id) ON DELETE SET NULL,
            changed_by_client_id BIGINT REFERENCES clients(id) ON DELETE SET NULL,
            comment              TEXT
             );
      `);


            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_booking_status_history_toStatus    ON booking_status_history(to_status);
            CREATE INDEX IF NOT EXISTS idx_booking_status_history_fromStatus  ON booking_status_history(from_status);
            CREATE INDEX IF NOT EXISTS idx_booking_status_history_booking_id  ON booking_status_history(booking_id);
            CREATE INDEX IF NOT EXISTS idx_booking_status_history_changed_at  ON booking_status_history(changed_at);
      `);

            await this.executeQuery(client, `
            CREATE OR REPLACE FUNCTION log_booking_status_change()
            RETURNS trigger LANGUAGE plpgsql AS $$
            DECLARE
            v_user_id   BIGINT;
            v_client_id BIGINT;
            v_comment   TEXT;
            BEGIN
            BEGIN v_user_id   := current_setting('app.user_id',   true)::bigint; EXCEPTION WHEN others THEN v_user_id := NULL; END;
            BEGIN v_client_id := current_setting('app.client_id', true)::bigint; EXCEPTION WHEN others THEN v_client_id := NULL; END;
             BEGIN v_comment   := current_setting('app.change_comment', true);    EXCEPTION WHEN others THEN v_comment := NULL; END;

            IF TG_OP = 'INSERT' THEN
            INSERT INTO booking_status_history (booking_id, from_status, to_status, changed_by_user_id, changed_by_client_id, comment)
            VALUES (NEW.id, NULL, NEW.status, v_user_id, v_client_id, COALESCE(v_comment, 'created'));
            RETURN NEW;

            ELSIF TG_OP = 'UPDATE' THEN
            IF NEW.status IS DISTINCT FROM OLD.status THEN
            INSERT INTO booking_status_history (booking_id, from_status, to_status, changed_by_user_id, changed_by_client_id, comment)
            VALUES (NEW.id, OLD.status, NEW.status, v_user_id, v_client_id, v_comment);
            END IF;
            RETURN NEW;
            END IF;

            RETURN NEW;
            END $$;
      `)


          await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_bookings_log_insert ON bookings;
            CREATE TRIGGER trg_bookings_log_insert
            AFTER INSERT ON bookings
            FOR EACH ROW
            EXECUTE FUNCTION log_booking_status_change();

            DROP TRIGGER IF EXISTS trg_bookings_log_status_update ON bookings;
            CREATE TRIGGER trg_bookings_log_status_update
            AFTER UPDATE OF status ON bookings
            FOR EACH ROW
            WHEN (OLD.status IS DISTINCT FROM NEW.status)
            EXECUTE FUNCTION log_booking_status_change();
`);

            migrationLogger.info('Migration 009 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {
            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_bookings_log_status_update ON bookings;
            DROP TRIGGER IF EXISTS trg_bookings_log_insert ON bookings;
      `)

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS booking_status_history CASCADE;
      `);

            migrationLogger.info('Migration 009 rolled back')
        } finally {
            client.release()
        }
    }
}



