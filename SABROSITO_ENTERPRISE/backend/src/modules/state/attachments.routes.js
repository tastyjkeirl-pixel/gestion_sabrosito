import {Router} from 'express';
import {pool} from '../../database/pool.js';
const router=Router();
const allowed=new Set(['image/jpeg','image/png','image/webp','application/pdf']);
router.post('/',async(req,res,next)=>{
 try{
  const {purchaseId,filename,mimeType,data}=req.body||{};
  if(!purchaseId||!filename||!allowed.has(mimeType)||typeof data!=='string') return res.status(400).json({message:'Archivo o datos del comprobante no válidos.'});
  const buffer=Buffer.from(data.replace(/^data:[^;]+;base64,/,'').replace(/^data:application\/pdf;base64,/,'').replace(/^data:image\/[^;]+;base64,/,'').replace(/\s/g,''),'base64');
  if(!buffer.length||buffer.length>7*1024*1024) return res.status(413).json({message:'Cada comprobante debe pesar como máximo 7 MB.'});
  const result=await pool.query('INSERT INTO purchase_attachments(purchase_id,filename,mime_type,content,size_bytes,uploaded_by) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,filename,mime_type,size_bytes',[purchaseId,String(filename).slice(0,220),mimeType,buffer,buffer.length,req.user.sub]);
  res.status(201).json({attachment:result.rows[0]});
 }catch(err){next(err);}
});
router.get('/:id',async(req,res,next)=>{
 try{const {rows}=await pool.query("SELECT filename,mime_type,content FROM purchase_attachments WHERE id=$1",[req.params.id]);if(!rows[0])return res.status(404).json({message:'No se encontró el comprobante.'});const file=rows[0];res.setHeader('Content-Type',file.mime_type);res.setHeader('Content-Disposition',`inline; filename*=UTF-8''${encodeURIComponent(file.filename)}`);res.setHeader('Cache-Control','private, no-store');res.send(file.content);}
 catch(err){next(err);}
});
export default router;
