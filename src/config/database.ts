// INTENTIONALLY INSECURE — For vlayer demo purposes only
import { Pool } from "pg";

// VIOLATION: Hardcoded database credentials (ENC-004)
const password = "P@ssw0rd_Pr0duction!2024";

// VIOLATION: Hardcoded connection string with credentials
const connectionString = "postgres://telehealth_admin:P@ssw0rd_Pr0duction@db.telehealth.internal:5432/patients_db";

// VIOLATION: SSL disabled for database connection
export const pool = new Pool({
  host: "db.telehealth.internal",
  port: 5432,
  database: "patients_db",
  user: "telehealth_admin",
  password: password,
  ssl: false,
  max: 20,
});

// VIOLATION: Hardcoded JWT secret
export const JWT_SECRET = "telehealth-jwt-secret-key-do-not-share-2024";

// VIOLATION: Hardcoded API key for third-party lab service
export const LAB_API_KEY = "lab_api_FAKE_DEMO_KEY_0000000000000";

// VIOLATION: Backup config without encryption
export const backupConfig = {
  schedule: "daily",
  path: "/var/backups/patients.sql",
  encrypt: false,
};
