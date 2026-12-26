import {Router} from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {config} from '../../config/env.js';
const router=Router();
const configuredPasswordHash=await bcrypt.hash(config.adminPassword,12);
router.post('/login',async(req,res)=>{
  const {username,password}=req.body||{};
  if(typeof username!=='string'||typeof password!=='string') return res.status(400).json({message:'Completa usuario y contraseña.'});
  const validUser=username===config.adminUser;
  const validPassword=await bcrypt.compare(password,configuredPasswordHash).catch(()=>false);
  if(!validUser||!validPassword) return res.status(401).json({message:'Credenciales incorrectas.'});
  const token=jwt.sign({sub:username,role:'admin'},config.jwtSecret,{expiresIn:'8h',issuer:'sabrosito-api'});
  res.json({token,expiresIn:28800,user:{username,role:'admin'}});
});
export default router;