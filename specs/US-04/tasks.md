# US-04 — Implementation tasks

- [ ] Compare `User`, `UserJpaEntity`, and `AuthController` against the Postman `Get Current User`, `Get User by ID`, and `Update Current User` contracts (`GET /api/v1/users/me`, `PUT /api/v1/users/me`, `GET /api/v1/users/{userId}`).
- [ ] Extend `User` domain model and `UserJpaEntity` with `bio`, `phone`, `avatarUrl`, and `updatedAt`, backed by a versioned database migration for `users`.
- [ ] Implement `GetCurrentUserUseCase`, `GetPublicProfileUseCase`, and `UpdateProfileUseCase` in `identity/application/`, enforcing validation rules and immutable identity/role fields.
- [ ] Create `UserController` in `identity/adapters/in/web/` with distinct `UserProfileResponse` (`/me`) and `PublicUserProfileResponse` (`/{userId}`) DTOs so private PII (`phone`, `email`, `keycloakId`) is not leaked publicly.
- [ ] Update `SecurityConfig` to permit `GET /api/v1/users/{userId}` publicly and require valid Bearer JWT authentication for `GET`/`PUT /api/v1/users/me`.
- [ ] Build profile viewing and editing screens/components in `frontend/web-app/shell` using MVVM, Atomic Design, TanStack Query, React Hook Form + Zod, and explicit loading, validation, error, and success states.
- [ ] Keep `UserMenu` / `HomePage` synchronized with updated `SessionUser.fullName` in `useSessionStore` after successful profile updates.
- [ ] Add backend unit, `MockMvc` security/validation, and persistence tests (`UserTest`, `UserControllerTest`, `UserPersistenceAdapterTest`) covering `200`, `400`, `401`, `404`, and immutable-field protection.
- [ ] Add frontend unit/component tests for the profile hooks and components; add structured profile events and bounded-cardinality Micrometer metrics without logging PII.
- [ ] Verify `GET /actuator/health` (`200`/`UP`), update OpenAPI docs and Postman assertions, and run `cd backend/uce-trade-api && mvn test` plus root `npm run build`, `npm run lint`, and `npm run test`.
