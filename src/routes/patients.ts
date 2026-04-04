// INTENTIONALLY INSECURE — For vlayer demo purposes only
import { Router, Request, Response } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { pool, JWT_SECRET } from "../config/database";

const router = Router();

// VIOLATION: No authentication middleware on PHI endpoints (ACL-001)

// GET /patients — List all patients
router.get("/", async (req: Request, res: Response) => {
  // VIOLATION: SELECT * exposes all PHI fields (access)
  const result = await pool.query("SELECT * FROM patients");

  // VIOLATION: PHI in console.log (PHI-002)
  console.log(`Returning ${result.rows.length} patient records with SSN and diagnosis data`);

  result.rows.forEach((patient) => {
    // VIOLATION: Logging individual patient PHI
    console.log(`Patient: ${patient.name}, SSN: ${patient.ssn}, DOB: ${patient.dob}`);
  });

  // VIOLATION: Unmasked PHI in API response (PHI-004)
  res.json(result.rows);
});

// GET /patients/:id — Get single patient
router.get("/:id", async (req: Request, res: Response) => {
  // VIOLATION: SQL injection via string concatenation (security)
  const query = "SELECT * FROM patients WHERE id = '" + req.params.id + "'";
  const result = await pool.query(query);

  if (result.rows.length === 0) {
    // VIOLATION: PHI context in error message (PHI-003)
    return res.status(404).json({
      error: `Patient not found with ID ${req.params.id}`,
      searchedSSN: req.query.ssn,
    });
  }

  const patient = result.rows[0];

  // VIOLATION: PHI in log statements (PHI-002)
  console.log(`Accessed patient: ${patient.name}, diagnosis: ${patient.diagnosis}, SSN: ${patient.ssn}`);

  // VIOLATION: Full PHI returned without masking
  res.json({
    id: patient.id,
    name: patient.name,
    ssn: patient.ssn,
    dob: patient.dob,
    diagnosis: patient.diagnosis,
    medications: patient.medications,
    insurance_id: patient.insurance_id,
    address: patient.address,
    phone: patient.phone,
  });
});

// POST /patients — Create patient
router.post("/", async (req: Request, res: Response) => {
  const { name, ssn, dob, diagnosis, password } = req.body;

  // VIOLATION: MD5 for password hashing (ENC-003)
  const hashedPassword = crypto.createHash("md5").update(password).digest("hex");

  // VIOLATION: SQL injection via template literal (security)
  const query = `INSERT INTO patients (name, ssn, dob, diagnosis, password) VALUES ('${name}', '${ssn}', '${dob}', '${diagnosis}', '${hashedPassword}')`;
  await pool.query(query);

  // VIOLATION: PHI in log (PHI-002)
  console.log(`Created patient: ${name}, SSN: ${ssn}, diagnosis: ${diagnosis}`);

  // VIOLATION: Hardcoded JWT secret used directly (ENC-004)
  const token = jwt.sign({ name, ssn }, JWT_SECRET);

  res.status(201).json({ message: "Patient created", token, ssn });
});

// DELETE /patients/:id — Delete patient
router.delete("/:id", async (req: Request, res: Response) => {
  // VIOLATION: No authentication check (ACL-001)
  // VIOLATION: No audit logging for PHI deletion (AUD-001)
  // VIOLATION: SQL injection (security)
  const query = "DELETE FROM patients WHERE id = '" + req.params.id + "'";
  await pool.query(query);

  // VIOLATION: No confirmation, no soft-delete, no retention check
  res.json({ deleted: true, id: req.params.id });
});

// PUT /patients/:id/diagnosis — Update diagnosis
router.put("/:id/diagnosis", async (req: Request, res: Response) => {
  const { diagnosis, icd_code } = req.body;

  // VIOLATION: SQL injection (security)
  const query = `UPDATE patients SET diagnosis = '${diagnosis}', icd_code = '${icd_code}' WHERE id = '${req.params.id}'`;
  await pool.query(query);

  // VIOLATION: No audit trail for PHI modification (AUD-001)
  // VIOLATION: PHI in log
  console.log(`Updated diagnosis for patient ${req.params.id}: ${diagnosis} (${icd_code})`);

  res.json({ updated: true });
});

export default router;
