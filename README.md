# Quizz API

Monorepo for the AI Development Quiz API (Express + Prisma + Postgres + Redis + BullMQ).

## Dev setup

1. Start infra:

```
docker compose -f infra/docker/docker-compose.yml up -d
```

2. Install deps:

```
npm install
```

3. Generate Prisma client + migrate + seed:

```
npm run prisma:generate
npm run db:migrate
npm run db:seed
```

4. Run API + worker:

```
npm run dev
npm run dev:worker
```

## Scripts

- `npm run lint`
- `npm run typecheck`
- `npm run test`

## Notes

- API runs on `PORT` (default 3000).
- `.env.example` documents required environment variables.
