# SDD Prompts — US-16 (`UT-37`)

## Prompt 1: Backend Venture Moderation Endpoints (`UT-140`)
> Implement the admin venture moderation flow in `backend/uce-trade-api` (`FR-06`, `FR-07`) to list `PENDING` ventures and approve (`APPROVED`) or reject (`REJECTED`) a venture. Enforce admin role authorization (`403 FORBIDDEN` for non-admin users), validate state transitions and venture existence (`404` / `400` `ProblemDetail`), record audit fields (`NFR-05`), and add tests.

## Prompt 2: Frontend Admin Pending Ventures Screen (`UT-141`)
> Implement the admin screen to review pending ventures and approve or reject them according to `specs/US-16/spec.md` (`FR-06`, `FR-07`). Show pending items clearly, allow submitting approval or rejection (with reason if applicable), update the list upon success, and handle error states cleanly.
