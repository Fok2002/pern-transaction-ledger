# Transaction Ledger System

A fintech-style PERN application for tracking accounts, transactions, and balances.

## Features
- JWT authentication with bcrypt
- PostgreSQL-backed account and transaction management
- Atomic transfer handling using Sequelize transactions
- React dashboard, account management, and transaction history

## Backend setup
1. Create a PostgreSQL database.
2. Copy server/.env.example to server/.env and update values.
3. Install dependencies:
   - cd server && npm install
4. Run migrations:
   - npm run migrate
5. Start the server:
   - npm run dev

## Frontend setup
1. Install dependencies:
   - cd client && npm install
2. Start the dev server:
   - npm run dev

## API examples
### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"password123"}'
```

### Create account
```bash
curl -X POST http://localhost:5000/api/accounts \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"accountType":"checking","accountNumber":"1001"}'
```
