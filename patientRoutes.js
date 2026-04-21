import express from "express";
import pool from "../db.js";

const router = express.Router();

// ADD NEW PATIENT
router.post("/add", async (req, res) => {
  try {
    const {
      name,
      age,
      gender,
      department,
      treatment,
      token,
      doctor,
      intime,
      outtime,
      active,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO patients
      (name, age, gender, department, treatment, token, doctor, intime, outtime, active)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *`,
      [
        name,
        age,
        gender,
        department,
        treatment,
        token,
        doctor,
        intime,
        outtime,
        active,
      ]
    );

    res.status(200).json({
      message: "Patient Added Successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("❌ Database Insert Error:", error);
    res.status(500).json({ error: "Database Error" });
  }
});

export default router;