import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const derive = promisify(scrypt);
const app = express();
const dataDir = fileURLToPath(new URL('./data/', import.meta.url));
mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(dataDir + 'auth.sqlite');
db.exec(`PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);`);
app.use(helmet());
app.use(express.json({limit:'16kb'}));
const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://frontend-sable-mu-gtsxifcoel.vercel.app'
];

app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');

    const origin = req.get('origin');

    if (
        req.method === 'POST' &&
        origin &&
        !allowedOrigins.includes(origin)
    ) {
        return res.status(403).json({
            message: 'Origin not allowed.'
        });
    }

    next();
});
const limiter = rateLimit({windowMs:15*60*1000,limit:20,standardHeaders:true,legacyHeaders:false,message:{message:'Too many attempts. Try again later.'}});
const hashToken = token => createHash('sha256').update(token).digest('hex');
const getToken = req => /(?:^|;\s*)forma_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
const publicUser = ({id,name,email}) => ({id,name,email});
function session(res,user) {
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hashToken(token),user.id,Date.now()+86400000);
  res.cookie('forma_session',token,{httpOnly:true,sameSite:'lax',maxAge:86400000,path:'/'});
  res.json({user:publicUser(user)});
}
const wrap = fn => (req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
app.post('/api/signup',limiter,wrap(async(req,res)=>{
  const {name,email,password}=req.body || {};
  if(typeof name!=='string'||!name.trim()||name.length>80||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email.trim())||typeof password!=='string'||password.length<8||password.length>128) return res.status(400).json({message:'Enter a valid name, email and password (8–128 characters).'});
  const normalized=email.trim().toLowerCase();
  const salt=randomBytes(16).toString('hex');
  const passwordHash=(await derive(password,salt,64)).toString('hex');
  if(db.prepare('SELECT id FROM users WHERE email=?').get(normalized)) return res.status(409).json({message:'An account with this email already exists.'});
  const result=db.prepare('INSERT INTO users(name,email,salt,password_hash) VALUES (?,?,?,?)').run(name.trim(),normalized,salt,passwordHash);
  session(res,{id:Number(result.lastInsertRowid),name:name.trim(),email:normalized});
}));
app.post('/api/login',limiter,wrap(async(req,res)=>{
  const {email,password}=req.body || {};
  if(typeof email!=='string'||typeof password!=='string'||email.length>254||password.length>128) return res.status(400).json({message:'Enter valid credentials.'});
  const user=db.prepare('SELECT * FROM users WHERE email=?').get(email.trim().toLowerCase());
  const actual=await derive(password,user?.salt || '00000000000000000000000000000000',64);
  if(!user||!timingSafeEqual(actual,Buffer.from(user.password_hash,'hex'))) return res.status(401).json({message:'Incorrect email or password.'});
  session(res,user);
}));
app.get('/api/me',(req,res)=>{
  const token=getToken(req);
  const user=token && db.prepare('SELECT users.id,users.name,users.email FROM users JOIN sessions ON users.id=sessions.user_id WHERE token_hash=? AND expires>?').get(hashToken(token),Date.now());
  if(!user) return res.status(401).json({message:'Please sign in.'});
  res.json({user:publicUser(user)});
});
app.post('/api/logout',(req,res)=>{const token=getToken(req); if(token) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hashToken(token)); res.clearCookie('forma_session',{path:'/',httpOnly:true,sameSite:'lax'});res.json({ok:true});});
app.use((err,req,res,next)=>{console.error(err.message);res.status(err.status===400?400:500).json({message:err.status===400?'Invalid request.':'Server error. Please try again.'});});
app.listen(process.env.PORT || 4000, "0.0.0.0", () => {
    console.log(`API running on port ${process.env.PORT || 4000}`);
});