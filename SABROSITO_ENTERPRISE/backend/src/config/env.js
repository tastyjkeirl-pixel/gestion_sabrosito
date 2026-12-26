import dotenv from 'dotenv';
dotenv.config();
const required = ['DATABASE_URL','JWT_SECRET','ADMIN_PASSWORD'];
for (const key of required) if (!process.env[key]) throw new Error(`Falta configurar ${key}`);
export const config = {
  port: Number(process.env.PORT || 10000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  adminUser: process.env.ADMIN_USER || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD,
  frontendUrl: process.env.FRONTEND_URL || '*',
  databaseSsl: process.env.DATABASE_SSL !== 'false'
};