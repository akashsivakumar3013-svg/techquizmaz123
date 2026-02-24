const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());
app.use(express.static("public"));

const db = new sqlite3.Database("./techquiz.db");

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teamName TEXT,
    leadName TEXT,
    member1 TEXT,
    member2 TEXT,
    member3 TEXT,
    score INTEGER DEFAULT 0,
    timeTaken INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Qualified'
  )`);
});

app.post("/register",(req,res)=>{
  const {teamName,leadName,member1,member2,member3}=req.body;
  db.run(`INSERT INTO teams(teamName,leadName,member1,member2,member3)
  VALUES(?,?,?,?,?)`,
  [teamName,leadName,member1,member2,member3],
  function(){res.json({id:this.lastID});});
});

app.post("/updateScore/:id",(req,res)=>{
  const {score,timeTaken}=req.body;
  db.run(`UPDATE teams SET score=?, timeTaken=? WHERE id=?`,
  [score,timeTaken,req.params.id],
  ()=>res.json({message:"updated"}));
});

app.post("/disqualify/:id",(req,res)=>{
  db.run(`UPDATE teams SET status='Disqualified' WHERE id=?`,
  [req.params.id],
  ()=>res.json({message:"disqualified"}));
});

app.post("/remove/:id",(req,res)=>{
  db.run(`DELETE FROM teams WHERE id=?`,
  [req.params.id],
  ()=>res.json({message:"removed"}));
});

app.get("/leaderboard",(req,res)=>{
  db.all(`SELECT * FROM teams ORDER BY score DESC, timeTaken ASC`,
  [],(err,rows)=>res.json(rows));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});