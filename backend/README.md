# Haven Backend — Healthcare Coordination Platform (MVP)

> **Note**: This directory contains the **MVP backend** service for the Haven Healthcare Coordination Platform.

For the full repository overview, architectural specification, database models, and API reference, please refer to the [Root README.md](file:///c:/projects/HavenRebuild/README.md).

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env

# 3. Apply database migrations & generate Prisma client
npx prisma migrate dev
npx prisma generate

# 4. Start development server
npm run dev

# 5. Run end-to-end verification tests
npm test
```
