import pg from 'pg';
import {config} from '../config/env.js';
const {Pool}=pg;
export const pool=new Pool({
  connectionString:config.databaseUrl,
  ssl:config.databaseSsl ? {rejectUnauthorized:false} : false,
  max:10,
  idleTimeoutMillis:30000,
  connectionTimeoutMillis:10000
});
pool.on('error',err=>console.error('PostgreSQL pool error:',err));