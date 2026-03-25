import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { config } from 'dotenv';
import { users, courses, assignments, uploads } from './schema';
import { mkdirSync } from 'fs';
import { dirname } from 'path';

// Ensure environment variables are loaded
config();

let db: BetterSQLite3Database | null = null;
let dbError: any = null;

if (process.env.DATABASE_URL) {
  try {
    // Extract SQLite file path from DATABASE_URL
    let dbPath = process.env.DATABASE_URL.replace('sqlite://', '');
    // Handle SQLite URL format with three slashes
    if (dbPath.startsWith('/')) {
      dbPath = dbPath.substring(1);
    }
    // Ensure directory exists
    const dbDir = dirname(dbPath);
    mkdirSync(dbDir, { recursive: true });
    
    const sqlite = new Database(dbPath);
    
    db = drizzle(sqlite);
    console.log('SQLite database connected successfully');
  } catch (error) {
    dbError = error;
    console.error('Database connection failed:', error);
  }
} else {
  dbError = new Error('DATABASE_URL is not set');
  console.error('DATABASE_URL is not set');
}

export { db, dbError };
