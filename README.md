# Full Stack Coding Challenge – Secure Task Management System

Implements the assessment requirements in an **NX monorepo**:

- NestJS + TypeORM + SQLite
- Angular + TailwindCSS
- Real JWT authentication (no mock auth)
- RBAC + org scoping (2-level hierarchy)
- Audit logging (console + file) + `/audit-log` endpoint
- Jest tests (backend + frontend)

## Setup

1. Install

```bash
npm install
```

2. Env

```bash
cp .env.example .env
```

3. Run (API + Dashboard)

```bash
npm run dev
```

- API: http://localhost:3333
- Dashboard: http://localhost:4200

## Demo users

- owner&#64;acme.com / password!
- admin&#64;acme.com / password!
- viewer&#64;acme.com / password!
