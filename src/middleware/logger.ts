// INTENTIONALLY INSECURE — For vlayer demo purposes only
import { Request, Response, NextFunction } from "express";

// VIOLATION: Middleware logs full request body including PHI (PHI-002)
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const timestamp = new Date().toISOString();

  // VIOLATION: Logging full request body — may contain SSN, DOB, diagnosis
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  console.log(`Request body:`, JSON.stringify(req.body));
  console.log(`Query params:`, JSON.stringify(req.query));
  console.log(`Headers:`, JSON.stringify(req.headers));

  // VIOLATION: PHI in log file without encryption or access controls
  const logEntry = {
    timestamp,
    method: req.method,
    path: req.path,
    body: req.body,
    query: req.query,
    ip: req.ip,
  };

  // VIOLATION: Writing PHI to unencrypted log file
  const fs = require("fs");
  fs.appendFileSync(
    "/var/log/telehealth/access.log",
    JSON.stringify(logEntry) + "\n"
  );

  next();
}

// VIOLATION: Error handler exposes PHI in error responses
export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  // VIOLATION: Logging patient data in error context
  console.error(`Error processing patient request:`, err.message, req.body);

  res.status(500).json({
    error: err.message,
    // VIOLATION: Leaking request body (may contain PHI) in error response
    requestData: req.body,
    stack: err.stack,
  });
}
