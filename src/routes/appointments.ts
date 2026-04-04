// INTENTIONALLY INSECURE — For vlayer demo purposes only
import { Router, Request, Response } from "express";
import cors from "cors";
import { pool } from "../config/database";

const router = Router();

// VIOLATION: CORS wildcard with credentials (access)
router.use(
  cors({
    origin: "*",
    credentials: true,
  })
);

// GET /appointments — Search by patient SSN in query params
router.get("/", async (req: Request, res: Response) => {
  // VIOLATION: PHI in URL query parameters (PHI-005)
  const { ssn, patient_name, dob } = req.query;

  // VIOLATION: SQL injection via string concatenation (security)
  let query = "SELECT * FROM appointments WHERE 1=1";
  if (ssn) query += ` AND patient_ssn = '${ssn}'`;
  if (patient_name) query += ` AND patient_name = '${patient_name}'`;

  const result = await pool.query(query);

  // VIOLATION: No audit logging for PHI access (AUD-001)

  // VIOLATION: Returning full PHI without masking
  res.json(result.rows);
});

// POST /appointments — Create appointment
router.post("/", async (req: Request, res: Response) => {
  const { patient_ssn, patient_name, doctor, date, reason, diagnosis } = req.body;

  // VIOLATION: PHI in console.log (PHI-002)
  console.log(`New appointment: patient ${patient_name} (SSN: ${patient_ssn}), diagnosis: ${diagnosis}`);

  // VIOLATION: SQL injection (security)
  const query = `INSERT INTO appointments (patient_ssn, patient_name, doctor, date, reason, diagnosis) VALUES ('${patient_ssn}', '${patient_name}', '${doctor}', '${date}', '${reason}', '${diagnosis}')`;
  await pool.query(query);

  // VIOLATION: No audit logging for PHI creation (AUD-001)

  res.status(201).json({
    message: "Appointment created",
    patient_ssn,
    diagnosis,
  });
});

// DELETE /appointments/:id — Cancel appointment
router.delete("/:id", async (req: Request, res: Response) => {
  // VIOLATION: No auth check (ACL-001)
  // VIOLATION: No audit logging (AUD-001)

  const result = await pool.query(
    "DELETE FROM appointments WHERE id = '" + req.params.id + "'"
  );

  if (result.rowCount === 0) {
    // VIOLATION: Diagnosis info in error message (PHI-003)
    return res.status(404).json({
      error: `Appointment not found. Patient diagnosis records may have been archived.`,
    });
  }

  res.json({ cancelled: true });
});

// GET /appointments/export — Export all appointments (no auth, no encryption)
router.get("/export", async (req: Request, res: Response) => {
  // VIOLATION: No authentication (ACL-001)
  // VIOLATION: No audit logging (AUD-001)
  const result = await pool.query("SELECT * FROM appointments");

  // VIOLATION: PHI in console.log
  console.log(`Exporting ${result.rows.length} appointments with patient SSN and diagnosis`);

  // VIOLATION: Unencrypted PHI export
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=appointments.csv");

  const csv = result.rows
    .map((r) => `${r.patient_name},${r.patient_ssn},${r.diagnosis},${r.date}`)
    .join("\n");

  res.send(`name,ssn,diagnosis,date\n${csv}`);
});

export default router;
