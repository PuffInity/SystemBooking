import {PoolClient} from 'pg'
import {BaseMigration, migrationLogger} from "../migration-base.system.js";


export class Migration014CreateSiteSettingsTable extends BaseMigration {
    async up(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            CREATE EXTENSION IF NOT EXISTS citext;
      `);



            await this.executeQuery(client, `
            CREATE TABLE IF NOT EXISTS settings (
            key         TEXT PRIMARY KEY,      
            value_json  JSONB NOT NULL,
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );

            CREATE TABLE IF NOT EXISTS pages (
            id               BIGSERIAL PRIMARY KEY,
            slug             TEXT UNIQUE NOT NULL, 
            title            TEXT NOT NULL,
            content_markdown TEXT NOT NULL,
            is_public        BOOLEAN NOT NULL DEFAULT TRUE,
            updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );`)



            await this.executeQuery(client, `
            CREATE INDEX IF NOT EXISTS idx_value_json_settings           ON settings(value_json);
                                                                            
            CREATE INDEX IF NOT EXISTS idx_title_pages                   ON pages(title);
            CREATE INDEX IF NOT EXISTS idx_content_markdown_pages        ON pages(content_markdown);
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
            DROP TRIGGER IF EXISTS trg_pages_updated_at ON pages;
            CREATE TRIGGER trg_pages_updated_at
            BEFORE UPDATE ON pages
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
            
            DROP TRIGGER IF EXISTS trg_settings_updated_at ON settings;
            CREATE TRIGGER trg_settings_updated_at
            BEFORE UPDATE ON settings
            FOR EACH ROW
            WHEN (OLD.* IS DISTINCT FROM NEW.*)
            EXECUTE FUNCTION set_updated_at();
      `);

            migrationLogger.info('Migration 014 executed')
        } finally {
            client.release()
        }
    }


    async down(client: PoolClient): Promise<void> {
        try {

            await this.executeQuery(client, `
            DROP TRIGGER IF EXISTS trg_settings_updated_at ON settings;
            DROP TRIGGER IF EXISTS trg_pages_updated_at ON pages;
      `);

            await this.executeQuery(client, `
            DROP TABLE IF EXISTS settings CASCADE;
            
            DROP TABLE IF EXISTS pages CASCADE;
      `);

            migrationLogger.info('Migration 014 rolled back')
        } finally {
            client.release()
        }
    }
}



