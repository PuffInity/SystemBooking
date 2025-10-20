import {migrationLogger} from "./migration-base.system.js";
import {pool} from "../config/db.config.js";

export class MigrationTracker {
    private static readonly TABLE_NAME = 'schema_migrations';

    static async createMigrationTable(): Promise<void> {
        const client = await pool.connect()

        const query = `
        CREATE TABLE IF NOT EXISTS ${this.TABLE_NAME}(
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`;
        try {
            await client.query(`BEGIN`)
            await client.query(query)
            migrationLogger.info(`Migration table - ${this.TABLE_NAME}, created or is exist`)
            await client.query(`COMMIT`)
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            migrationLogger.error(`Failed to create table for migration - ${this.TABLE_NAME}`, {message: message})
            await client.query(`ROLLBACK`)
            throw error
        } finally {
            client.release()
        }
    };


    static async getExecutedMigrations(): Promise<string[]> {
        const client = await pool.connect()

        const query = `
            SELECT filename
            FROM ${this.TABLE_NAME}
            ORDER BY executed_at
        `
        try {
            const result = await client.query(query)
            return result.rows.map(row => row.filename)
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            migrationLogger.error(`Failed to getting filename from table ${this.TABLE_NAME}`, {message: message})
            throw error
        } finally {
            client.release()
        }
    }

    static async recordMigration(filename: string): Promise<void> {
        const client = await pool.connect()
        const query = `
            INSERT INTO ${this.TABLE_NAME} (filename)
            VALUES ($1)
        `
        try {
            await client.query(`BEGIN`)
            await client.query(query, [filename])
            migrationLogger.info('Record filename to the migration table is successfully')
            await client.query(`COMMIT`)
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            migrationLogger.error('Failed when filename is recording to the migration table', {message: message})
            await client.query(`ROLLBACK`)
            throw error
        }finally {
             client.release()
        }
    }


    static async removeMigration(filename: string): Promise<void> {
        const client = await pool.connect()
        const query = `
            DELETE
            FROM ${this.TABLE_NAME}
            WHERE filename = $1
        `;
        try {
            await client.query(`BEGIN`)
            await client.query(query, [filename])
            migrationLogger.info(`Migration ${filename} removed from ${this.TABLE_NAME}`)
            await client.query(`COMMIT`)
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            migrationLogger.error(`Failed removed ${filename} from ${this.TABLE_NAME}`, {message: message})
            await client.query(`ROLLBACK`)
            throw error
        }finally {
             client.release()
        }
    }


}