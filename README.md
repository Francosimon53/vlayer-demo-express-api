# vlayer Demo: Express Telehealth API with HIPAA Violations

This is a **deliberately insecure** Express.js telehealth API designed to demonstrate [vlayer](https://vlayer.app) HIPAA compliance scanning.

> **DO NOT use this code in production.** It contains intentional security and compliance violations.

## Try it yourself

```bash
git clone https://github.com/Francosimon53/vlayer-demo-express-api.git
cd vlayer-demo-express-api
npx vlayer scan ./src
npx vlayer score ./src
```

## What vlayer finds

Running `npx vlayer scan ./src` on this project detects **20+ violations** across all 5 HIPAA categories:

| Category | Findings | Examples |
|----------|----------|----------|
| PHI Exposure | 6 | SSN in logs, diagnosis in errors, PHI in query params, unmasked responses |
| Encryption | 4 | MD5 password hashing, hardcoded JWT secret, hardcoded DB credentials, HTTP endpoints |
| Audit Logging | 4 | No access logs on PHI reads, full request body logging, no auth event logging |
| Access Control | 3 | No auth middleware, CORS wildcard with credentials, no RBAC |
| Data Retention | 3 | No retention policy, unlogged deletes, no backup verification |

## File structure

```
src/
├── routes/patients.ts       # Patient CRUD — PHI logging, SQL injection, no auth, weak crypto
├── routes/appointments.ts   # Appointments — PHI in URLs, no audit, CORS misconfig
├── middleware/logger.ts      # Request logger — logs full PHI request bodies
└── config/database.ts        # DB config — hardcoded PostgreSQL credentials
```

## Learn more

- [vlayer Website](https://vlayer.app)
- [vlayer Documentation](https://docs.vlayer.app)
- [vlayer Playground](https://play.vlayer.app)
- [GitHub](https://github.com/Francosimon53/verification-layer)

## License

MIT
