import express from "express";
import cors from "cors";
import pool from "./db.js";
import bcrypt from "bcryptjs";

const app = express();
app.use(cors());
app.use(express.json());

/* ---------------------------------------------------
   🔐 SECURE LOGIN CREDENTIALS
----------------------------------------------------- */
const USERS = {
  admin: bcrypt.hashSync("Admin@123!", 10),
  editor: bcrypt.hashSync("Editor@123!", 10),
};

/* ---------------------------------------------------
   🔐 LOGIN API
----------------------------------------------------- */
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const hash = USERS[username];

  if (!hash) {
    return res.status(401).json({ message: "Invalid Username" });
  }

  const isMatch = bcrypt.compareSync(password, hash);

  if (!isMatch) {
    return res.status(401).json({ message: "Invalid Password" });
  }

  const role = username === "admin" ? "admin" : "editor";

  return res.json({ success: true, role, message: "Login Successful" });
});

/* ---------------------------------------------------
   ✔ TEST ROUTE
----------------------------------------------------- */
app.get("/", (req, res) => {
  res.send("Backend is running");
});

/* ---------------------------------------------------
   ✔ GET ALL PATIENTS
----------------------------------------------------- */
app.get("/patients", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM patients ORDER BY id DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Cannot fetch patients" });
  }
});

/* ---------------------------------------------------
   ✔ ADD PATIENT
----------------------------------------------------- */
app.post("/patients", async (req, res) => {
  const p = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO patients
       (name, age, gender, department, treatment, token, doctor, intime, outtime, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        p.name,
        p.age,
        p.gender,
        p.department,
        p.treatment,
        p.token,
        p.doctor,
        p.intime,
        p.outtime,
        p.status,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Cannot add patient" });
  }
});

/* ---------------------------------------------------
   ✔ UPDATE PATIENT
----------------------------------------------------- */
app.put("/patients/:id", async (req, res) => {
  const id = req.params.id;
  const p = req.body;

  try {
    const result = await pool.query(
      `UPDATE patients SET
       name=$1,
       age=$2,
       gender=$3,
       department=$4,
       treatment=$5,
       token=$6,
       doctor=$7,
       intime=$8,
       outtime=$9,
       status=$10
       WHERE id=$11
       RETURNING *`,
      [
        p.name,
        p.age,
        p.gender,
        p.department,
        p.treatment,
        p.token,
        p.doctor,
        p.intime,
        p.outtime,
        p.status,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Cannot update patient" });
  }
});

/* ---------------------------------------------------
   ✔ DELETE PATIENT
----------------------------------------------------- */
app.delete("/patients/:id", async (req, res) => {
  const id = req.params.id;

  try {
    await pool.query("DELETE FROM patients WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Cannot delete patient" });
  }
});

/* ---------------------------------------------------
   ✔ START SERVER
----------------------------------------------------- */
app.listen(5000, () => {
  console.log("Server running on port 5000");
});