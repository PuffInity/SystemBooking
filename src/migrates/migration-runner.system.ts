import * as fs from 'fs'
import * as path from 'node:path'
import {fileURLToPath} from "node:url";
import {pool} from "../config/db.config.js";
import {MigrationTracker} from "./migration-table.system.js";
import {Migration, migrationLogger} from "./migration-base.system.js";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

type MigrationConstructor = new () => Migration

interface MigrationModule {
    default?: MigrationConstructor

    [key: string]: unknown
}


export class MigrationRunner {
    private static readonly MIGRATION_DIR = path.join(__dirname, './migrate-files')

    private static async getMigrationFiles(): Promise<string[]> {
        try {
            const files = fs.readdirSync(this.MIGRATION_DIR)
                .filter(file => file.endsWith('ts') && !file.endsWith('.d.ts'))
                .sort()

            migrationLogger.info(`was find ${files.length} file`)
            return files;
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            migrationLogger.error('failed found migration files', {message: message})
            throw error
        }
    }


    private static async loadMigration(file: string): Promise<Migration> {
        try {
            const migrationPath = path.join(this.MIGRATION_DIR, file);
            const migrationObj = await import(migrationPath) as MigrationModule

            let migrationClass: MigrationConstructor

            if (migrationObj.default) {
                migrationClass = migrationObj.default
            } else {
                const exportedValues = Object.values(migrationObj).filter(
                    (value): value is MigrationConstructor => typeof value === 'function' &&
                        value.prototype &&
                        typeof value.prototype.up === 'function' &&
                        typeof value.prototype.down === 'function'
                )
                const migrationClassNotDefault = exportedValues[0]

                if (!migrationClassNotDefault) {
                    migrationLogger.error('Failed, migrationClassNotDefault is empty', {
                        file: migrationClassNotDefault,
                        path: migrationPath,
                    })
                    throw new Error('Failed file')
                }
                migrationClass = migrationClassNotDefault
            }
            if (typeof migrationClass !== "function") {
                migrationLogger.error('Failed migration file is not a function', {migrationFile: typeof migrationClass,})
                throw new Error('filed migration file')
            }

            return new migrationClass()
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            migrationLogger.error('failed load migration', {message: message,})
            throw error
        }
    }

    static async runMigrations(): Promise<void> {
        migrationLogger.info('Running migration')
        try {

            await MigrationTracker.createMigrationTable()

            const migrationFiles = await MigrationRunner.getMigrationFiles()
            const executedMigrations = await MigrationTracker.getExecutedMigrations()

            const pendingMigrations = migrationFiles.filter(file => !executedMigrations.includes(file))

            if(pendingMigrations.length === 0) {
                migrationLogger.info('No migrations to run', {migration: pendingMigrations.length})
                return
            }
            migrationLogger.info(`Pending migrations`, {migration: pendingMigrations.length})

            for(const file of pendingMigrations) {
                const client = await pool.connect()
                migrationLogger.info(`Running migration: ${file}`)
                try {
                    const migration = await MigrationRunner.loadMigration(file)
                    await migration.up(client)
                    await MigrationTracker.recordMigration(file)
                    migrationLogger.info(`Migration ${file} completed`)
                }finally {
                    client.release()
                }
            }
        }catch(error) {
            const message = error instanceof Error ? error.message : String(error)
            migrationLogger.error('Failed run migration system', {message: message})
            throw error
        }
    }


    static async rollbackMigrations(): Promise<void> {
        migrationLogger.info('Running rollback migration')
        try {
             const executedMigrations = await MigrationTracker.getExecutedMigrations()

            if(executedMigrations.length === 0) {
                migrationLogger.info('No migration to rollback', {migration: executedMigrations.length})
                return;
            }
            const lastMigration = executedMigrations[executedMigrations.length - 1]
            migrationLogger.info(`Last migrations: ${lastMigration}`)

            const migration = await this.loadMigration(lastMigration)
            const client = await pool.connect()
            try {
                await migration.down(client)
                await MigrationTracker.removeMigration(lastMigration)
                migrationLogger.info(`Migration ${lastMigration} rolled back `)
            }finally {
                client.release()
            }
        }catch(error) {
            const message = error instanceof Error ? error.message : String(error);
            migrationLogger.error('Failed roll back migration', {message: message})
            throw error;
        }
    }


    static async getMigrationStatus(): Promise<void> {
        migrationLogger.info('Running migration status')
        try {
            const migrationFiles = await MigrationRunner.getMigrationFiles()
            const executedMigrations = await MigrationTracker.getExecutedMigrations()
            if(migrationFiles.length === 0) {
                migrationLogger.info('No found migrations')
                return
            }
            migrationLogger.info(`Migration files found ${migrationFiles.length}`)
            migrationFiles.forEach(file => {
                const isExecuted = executedMigrations.includes(file)
                const status = isExecuted ? 'executed' : 'pending'
                migrationLogger.info(`${file} : ${status}`)
            })

            const pendingCount = migrationFiles.length - executedMigrations.length
            migrationLogger.info(`total:${migrationFiles.length}, executed:${executedMigrations.length} pending:${pendingCount}`)
        }catch(error) {
            const message = error instanceof Error ? error.message : String(error)
            migrationLogger.error('Failed status migration', {message:message})
            throw error
        }
    }
}