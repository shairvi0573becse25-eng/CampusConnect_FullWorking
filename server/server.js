import express from 'express';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const app = express();
app.use(express.json({limit:'1mb'}));

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root@123',
  database: process.env.DB_NAME || 'campus_events_planner',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  ssl: process.env.DB_SSL_CA
    ? {
        ca: process.env.DB_SSL_CA,
        rejectUnauthorized: true
      }
    : undefined
});

const tokenSecret = process.env.JWT_SECRET || 'change-this-secret-before-deploying';
const asyncRoute = fn => (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const auth = asyncRoute(async(req,res,next)=>{
  const header=req.headers.authorization||'';
  const token=header.startsWith('Bearer ')?header.slice(7):'';
  if(!token) return res.status(401).json({error:'Please sign in first.'});
  try {
    const payload=jwt.verify(token,tokenSecret);
    const [rows]=await pool.execute('SELECT user_id, full_name, email FROM users WHERE user_id=?',[payload.userId]);
    if(!rows.length) return res.status(401).json({error:'Your session is no longer valid.'});
    req.user=rows[0]; next();
  } catch { return res.status(401).json({error:'Please sign in again.'}); }
});
const eventSelect=`SELECT e.event_id AS id,e.title,e.category,e.description,
 DATE_FORMAT(e.event_date,'%Y-%m-%d') AS date,
 TIME_FORMAT(e.event_time,'%H:%i') AS time,e.venue,e.total_seats AS seats,
 e.registered_count AS registered, '🎉' AS emoji
 FROM events e`;
app.get('/api/health',asyncRoute(async(req,res)=>{await pool.query('SELECT 1');res.json({ok:true,database:'connected'});}));
app.post('/api/auth/register',asyncRoute(async(req,res)=>{
 const {name,email,password}=req.body||{};
 if(!name?.trim()||!email?.trim()||!password||password.length<8) return res.status(400).json({error:'Enter your name, a valid email and a password with at least 8 characters.'});
 const [exists]=await pool.execute('SELECT user_id FROM users WHERE email=?',[email.trim().toLowerCase()]);
 if(exists.length) return res.status(409).json({error:'An account with this email already exists.'});
 const hash=await bcrypt.hash(password,12);
 const [result]=await pool.execute('INSERT INTO users(full_name,email,password) VALUES(?,?,?)',[name.trim(),email.trim().toLowerCase(),hash]);
 const user={id:result.insertId,name:name.trim(),email:email.trim().toLowerCase()};
 const token=jwt.sign({userId:user.id},tokenSecret,{expiresIn:'7d'});
 res.status(201).json({user,token});
}));
app.post('/api/auth/login',asyncRoute(async(req,res)=>{
 const {email,password}=req.body||{};
 const [rows]=await pool.execute('SELECT user_id,full_name,email,password FROM users WHERE email=?',[String(email||'').trim().toLowerCase()]);
 if(!rows.length) return res.status(401).json({error:'Incorrect email or password.'});
 const r=rows[0];
 let valid=false;
 try{valid=await bcrypt.compare(password||'',r.password);}catch{valid=false;}
 // Accounts created by the original Java console app stored plain passwords.
 // Accept a matching legacy password once, then upgrade it to a bcrypt hash.
 if(!valid && r.password === (password||'')){valid=true;const upgraded=await bcrypt.hash(password,12);await pool.execute('UPDATE users SET password=? WHERE user_id=?',[upgraded,r.user_id]);}
 if(!valid)return res.status(401).json({error:'Incorrect email or password.'});
 const user={id:r.user_id,name:r.full_name,email:r.email};
 res.json({user,token:jwt.sign({userId:user.id},tokenSecret,{expiresIn:'7d'})});
}));
app.get('/api/auth/me',auth,(req,res)=>res.json({user:{id:req.user.user_id,name:req.user.full_name,email:req.user.email}}));
app.get('/api/events',asyncRoute(async(req,res)=>{
 const [rows]=await pool.query(`${eventSelect} ORDER BY e.event_date,e.event_time`);
 res.json(rows);
}));
app.get('/api/events/:id',asyncRoute(async(req,res)=>{
 const [rows]=await pool.execute(`${eventSelect} WHERE e.event_id=?`,[req.params.id]);
 if(!rows.length)return res.status(404).json({error:'Event not found.'});
 res.json(rows[0]);
}));
app.post('/api/events',auth,asyncRoute(async(req,res)=>{
 const {title,category,description,date,time,venue,seats,emoji}=req.body||{};
 if(!title||!category||!description||!date||!time||!venue||!Number.isInteger(Number(seats))||Number(seats)<1) return res.status(400).json({error:'Please complete all event fields and enter at least one seat.'});
 const [r]=await pool.execute(`INSERT INTO events(title,category,description,event_date,event_time,venue,total_seats,registered_count)
 VALUES(?,?,?,?,?,?,?,0)`,[title,category,description,date,time,venue,Number(seats)]);
 const [rows]=await pool.execute(`${eventSelect} WHERE e.event_id=?`,[r.insertId]);
 res.status(201).json(rows[0]);
}));
app.get('/api/me/saved',auth,asyncRoute(async(req,res)=>{
 const [rows]=await pool.execute(`${eventSelect} JOIN saved_events s ON s.event_id=e.event_id WHERE s.user_id=?`,[req.user.user_id]);res.json(rows);
}));
app.post('/api/me/saved/:eventId',auth,asyncRoute(async(req,res)=>{
 const [ev]=await pool.execute('SELECT event_id FROM events WHERE event_id=?',[req.params.eventId]);
 if(!ev.length)return res.status(404).json({error:'Event not found.'});
 await pool.execute('INSERT IGNORE INTO saved_events(user_id,event_id) VALUES(?,?)',[req.user.user_id,req.params.eventId]);
 res.json({ok:true});
}));
app.delete('/api/me/saved/:eventId',auth,asyncRoute(async(req,res)=>{
 await pool.execute('DELETE FROM saved_events WHERE user_id=? AND event_id=?',[req.user.user_id,req.params.eventId]);res.json({ok:true});
}));
app.get('/api/me/registrations',auth,asyncRoute(async(req,res)=>{
 const [rows]=await pool.execute(`${eventSelect} JOIN registrations r ON r.event_id=e.event_id WHERE r.user_id=?`,[req.user.user_id]);res.json(rows);
}));
app.post('/api/me/registrations/:eventId',auth,asyncRoute(async(req,res)=>{
 const conn=await pool.getConnection();
 try{
  await conn.beginTransaction();
  const [ev]=await conn.execute('SELECT total_seats,registered_count FROM events WHERE event_id=? FOR UPDATE',[req.params.eventId]);
  if(!ev.length){await conn.rollback();return res.status(404).json({error:'Event not found.'});}
  const [existing]=await conn.execute('SELECT registration_id FROM registrations WHERE user_id=? AND event_id=?',[req.user.user_id,req.params.eventId]);
  if(existing.length){await conn.rollback();return res.status(409).json({error:'You are already registered for this event.'});}
  if(ev[0].registered_count>=ev[0].total_seats){await conn.rollback();return res.status(409).json({error:'Sorry, no seats are available.'});}
  await conn.execute('INSERT INTO registrations(user_id,event_id) VALUES(?,?)',[req.user.user_id,req.params.eventId]);
  await conn.execute('UPDATE events SET registered_count=registered_count+1 WHERE event_id=?',[req.params.eventId]);
  await conn.commit();res.json({ok:true});
 }catch(e){await conn.rollback();throw e;}finally{conn.release();}
}));
app.delete('/api/me/registrations/:eventId',auth,asyncRoute(async(req,res)=>{
 const conn=await pool.getConnection();
 try{
  await conn.beginTransaction();
  const [r]=await conn.execute('DELETE FROM registrations WHERE user_id=? AND event_id=?',[req.user.user_id,req.params.eventId]);
  if(r.affectedRows) await conn.execute('UPDATE events SET registered_count=GREATEST(registered_count-1,0) WHERE event_id=?',[req.params.eventId]);
  await conn.commit();res.json({ok:true});
 }catch(e){await conn.rollback();throw e;}finally{conn.release();}
}));
app.post('/api/contact',asyncRoute(async(req,res)=>{
 const {name,email,subject,message}=req.body||{};
 if(!name?.trim()||!email?.trim()||!message?.trim())return res.status(400).json({error:'Please enter your name, email and message.'});
 await pool.execute('INSERT INTO contact_messages(name,email,subject,message) VALUES(?,?,?,?)',[name.trim(),email.trim(),subject?.trim()||'',message.trim()]);
 res.status(201).json({ok:true});
}));
app.use((err,req,res,next)=>{
 console.error(err);
 if(err.code==='ER_DUP_ENTRY')return res.status(409).json({error:'This record already exists.'});
 if(err.code==='ER_NO_SUCH_TABLE'||err.code==='ER_BAD_DB_ERROR')return res.status(503).json({error:'Database is not initialized. Import database/schema.sql and check your environment settings.'});
 res.status(500).json({error:'Something went wrong. Please try again.'});
});
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const dist=path.resolve(__dirname,'../dist');
app.use(express.static(dist));
app.get('*',(req,res)=>res.sendFile(path.join(dist,'index.html')));
const port=Number(process.env.PORT||3000);
app.listen(port,()=>console.log(`Campus Connect running on port ${port}`));
