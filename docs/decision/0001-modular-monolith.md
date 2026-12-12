# ADR 0001: Modular monolith with enforced boundaries

Status: Accepted
Date: 2026-12-10

## Context
CaseGuard is a multi-tenant compliance case management platform built and
operated by one developer. It needs strong consistency (cases, approvals,
audit ledger) and one database. Splitting it into services now would add
network failures, distributed transactions, and deployment overhead with
no scaling problem to justify them.

## Decision
One NestJS (Fastify) application in `apps/api`, split into modules under
`src/modules` (tenants, users, auth, cases, documents, audit). Each module
exposes a public API through `index.ts` only. Layers inside a module point
inward (api -> application -> domain). ESLint rules enforce both the
module boundaries and the layer direction, so the structure cannot erode
silently.

## Consequences
Good:
- Simple to build, test, run, and deploy: one process, one database.
- Cross-module changes and refactors are cheap, with local transactions.
- Clear module boundaries leave a path to extract a service later
  (planned in Project 2).

Bad:
- Boundaries depend on discipline. The lint rules are the only wall, and a
  disabled rule or a missed config silently removes it.
- One shared database means modules could couple through tables.
- One deployable: a bug or load spike in one module affects the whole app.

- Independent scaling of a single module is not possible.