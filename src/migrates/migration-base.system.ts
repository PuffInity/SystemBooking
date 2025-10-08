import{Pool,QueryResult,QueryResultRow} from "pg";
import {createAppLogger} from "../utils/logger/logger.js";

export const migrationLogger = createAppLogger({service: 'Migration'})

export interface Migration {
    up(pool: Pool): Promise<void>;
    down(pool: Pool): Promise<void>;
}


export abstract class BaseMigration implements Migration {
    abstract up (pool: Pool): Promise<void>
    abstract down (pool: Pool): Promise<void>

    protected async executeQuery<T extends QueryResultRow = QueryResultRow>(pool: Pool, query: string, params?: (string | number | boolean | Date | null)[]): Promise<QueryResult<T>> {
        try {
            migrationLogger.info('Start executing query',{ query: query.substring(0,50) + '...'})
        const result = await pool.query<T>(query,params)
            migrationLogger.info('Query executed successfully', {rowCount: result.rowCount})
            return result;
        }catch(error) {
            const message = error instanceof Error ? error.message : String(error);
            migrationLogger.error('error executing query', {message: message, query: query, params: params})
            throw error
        }

    }

}
