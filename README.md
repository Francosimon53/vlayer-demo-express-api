# Demo: an Express telehealth API with HIPAA violations

This is a **deliberately insecure** app, made to try [verification-layer](https://github.com/Francosimon53/verification-layer), the open-source HIPAA scanner that [vlayer](https://vlayer.app) began as. Every patient in it is made up.

> **DO NOT use this code in production.** It contains intentional security and compliance violations.

## Try it yourself

```bash
git clone https://github.com/Francosimon53/vlayer-demo-express-api.git
cd vlayer-demo-express-api
npx verification-layer scan ./src
npx verification-layer score ./src
```

## What the scanner finds

Version 0.28.1 finds **26 types of problem** in `./src`, in four of its five categories:

| Category | Types | Examples |
|----------|----------|----------|
| Patient data exposed | 6 | Patient data in logs and in error messages |
| Encryption | 4 | Hardcoded credentials, SSL turned off, a weak password hash |
| Access control | 15 | SQL built by joining strings, CORS open to everyone, `SELECT *` |
| Audit logging | 1 | No vulnerability scanning |

## Files

```
src/
├── routes/patients.ts       # Patients: logs their data, SQL injection, no sign-in, weak hash
├── routes/appointments.ts   # Appointments: patient data in addresses, no record of access, open CORS
├── middleware/logger.ts     # Logs whole requests, patient data included
└── config/database.ts       # The database password, in the code
```

## Learn more

- [The scanner](https://vlayer.app/scanner)
- [Try it in your browser](https://play.vlayer.app)
- [Its code](https://github.com/Francosimon53/verification-layer)

## License

MIT
