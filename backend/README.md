# School Management System - Backend

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install express cors dotenv @prisma/client prisma bcrypt jsonwebtoken
   ```

2. Initialize Prisma:
   ```bash
   npx prisma init
   ```

3. Configure your database:
   - Copy `.env.example` to `.env`
   - Update `DATABASE_URL` with your PostgreSQL credentials

4. Run database migrations (after creating schema):
   ```bash
   npx prisma migrate dev --name init
   ```

5. Start the server:
   ```bash
   npm start
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

## API Endpoints

- `GET /` - API status check
- `GET /api/health` - Health check endpoint
