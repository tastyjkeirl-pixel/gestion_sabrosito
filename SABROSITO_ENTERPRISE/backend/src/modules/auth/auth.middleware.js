import jwt from 'jsonwebtoken';
import {config} from '../../config/env.js';
export function authenticate(req,res,next){
  const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  try{
    if(!token) throw new Error('missing token');
    req.user=jwt.verify(token,config.jwtSecret,{issuer:'sabrosito-api'});
    next();
  }catch{return res.status(401).json({message:'Sesión no válida o vencida.'});}
}