import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {pool} from './database/pool.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {config} from './config/env.js';
import authRoutes from './modules/auth/auth.routes.js';
import stateRoutes from './modules/state/state.routes.js';
import attachmentRoutes from './modules/state/attachments.routes.js';
import {authenticate} from './modules/auth/auth.middleware.js';

const app=express();
const here=path.dirname(fileURLToPath(import.meta.url));
await pool.query(await fs.readFile(path.join(here,'database','migrations','001_initial.sql'),'utf8'));
app.disable('x-powered-by');
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin:(origin,callback)=>{
  if(!origin||config.frontendUrl==='*'||origin===config.frontendUrl||/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) return callback(null,true);
  return callback(new Error('Origen no autorizado por CORS.'));
},methods:['GET','POST','PUT','OPTIONS'],allowedHeaders:['Content-Type','Authorization']}));
app.use(express.json({limit:'12mb'}));
app.get('/health',async(req,res)=>{
  try{await pool.query('SELECT 1');res.json({status:'ok',service:'sabrosito-api',database:'connected'});}
  catch{res.status(503).json({status:'error',database:'disconnected'});}
});
app.use('/api/auth',authRoutes);
app.use('/api/state',authenticate,stateRoutes);
app.use('/api/purchase-attachments',authenticate,attachmentRoutes);
app.use((req,res)=>res.status(404).json({message:'Ruta no encontrada.'}));
app.use((err,req,res,next)=>{
  console.error(err);
  res.status(500).json({message:'Error interno del servidor.'});
});
const server=app.listen(config.port,'0.0.0.0',()=>console.log(`Sabrosito API escuchando en ${config.port}`));
async function shutdown(){server.close(()=>pool.end(()=>process.exit(0)));}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
