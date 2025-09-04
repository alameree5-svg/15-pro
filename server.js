const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'data.sqlite');
const INIT_FILE = path.join(__dirname, 'init.sql');

if (!fs.existsSync(DB_FILE) && fs.existsSync(INIT_FILE)) {
  const initSql = fs.readFileSync(INIT_FILE, 'utf-8');
  const tmp = new sqlite3.Database(DB_FILE);
  tmp.exec(initSql, (err) => {
    if (err) console.error("DB init error:", err);
    else console.log("✅ Database initialized from init.sql");
    tmp.close();
  });
}

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

const db = new sqlite3.Database(DB_FILE);
function run(sql, params=[]) { return new Promise((res,rej)=> db.run(sql, params, function(err){ err?rej(err):res(this);})); }
function get(sql, params=[]) { return new Promise((res,rej)=> db.get(sql, params, (err,row)=> err?rej(err):res(row))); }
function all(sql, params=[]) { return new Promise((res,rej)=> db.all(sql, params, (err,rows)=> err?rej(err):res(rows))); }
function genId(){ return 'id-'+crypto.randomBytes(8).toString('hex'); }

const sessions = new Map();
function authRequired(req,res,next){
  const hdr = req.headers['authorization']||'';
  const token = hdr.startsWith('Bearer ')? hdr.slice(7):null;
  if(!token || !sessions.has(token)) return res.status(401).json({ok:false});
  req.user=sessions.get(token); next();
}
function adminOnly(req,res,next){ if(req.user.role!=='admin') return res.status(403).json({ok:false}); next(); }

app.post('/api/login', async (req,res)=>{
  let {username,password} = req.body||{};
  username=(username||'').trim(); password=(password||'').trim();
  if(username.toLowerCase()==='admin' && password==='admin'){
    const t=crypto.randomBytes(24).toString('hex');
    sessions.set(t,{user:'admin',role:'admin'});
    return res.json({ok:true,user:'admin',role:'admin',token:t});
  }
  const emp=await get(`SELECT * FROM employees WHERE name=?`,[username]);
  if(emp && emp.pass && emp.pass===password){
    const t=crypto.randomBytes(24).toString('hex');
    sessions.set(t,{user:emp.name,role:emp.role||'employee',empId:emp.id});
    return res.json({ok:true,user:emp.name,role:emp.role||'employee',token:t});
  }
  res.status(401).json({ok:false,error:'INVALID_CREDENTIALS'});
});

app.listen(PORT,()=>console.log("Salon15 Pro9 running on port "+PORT));
