import {Router} from 'express';
import {pool} from '../../database/pool.js';
const router=Router();
router.get('/',async(req,res,next)=>{
  try{
    const {rows}=await pool.query('SELECT payload,revision,updated_at FROM app_state WHERE id=1');
    res.json(rows[0]?{state:rows[0].payload,revision:Number(rows[0].revision),updatedAt:rows[0].updated_at}:{state:null,revision:0,updatedAt:null});
  }catch(err){next(err);}
});
router.put('/',async(req,res,next)=>{
  const state=req.body;
  if(!state||typeof state!=='object'||Array.isArray(state)) return res.status(400).json({message:'El formato de datos no es válido.'});
  const required=['sites','items','suppliers','purchases','outputs','transfers','moves','expenses'];
  if(!required.every(k=>Array.isArray(state[k]))) return res.status(400).json({message:'El respaldo no contiene todas las colecciones requeridas.'});
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const result=await client.query(`
      INSERT INTO app_state(id,payload,revision,updated_by)
      VALUES(1,$1::jsonb,1,$2)
      ON CONFLICT(id) DO UPDATE SET payload=EXCLUDED.payload,
        revision=app_state.revision+1,updated_at=NOW(),updated_by=EXCLUDED.updated_by
      RETURNING revision,updated_at
    `,[JSON.stringify(state),req.user.sub]);
    const revision=Number(result.rows[0].revision);
    await client.query('INSERT INTO audit_log(actor,action,entity,revision) VALUES($1,$2,$3,$4)',[req.user.sub,'STATE_SNAPSHOT_SAVED','application',revision]);
    await client.query('COMMIT');
    res.json({ok:true,revision,updatedAt:result.rows[0].updated_at});
  }catch(err){await client.query('ROLLBACK');next(err);}
  finally{client.release();}
});
export default router;
