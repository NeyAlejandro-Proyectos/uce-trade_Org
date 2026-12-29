# Postman: API collection and mock server

| File | Use |
| --- | --- |
| `UCE Trade API.postman_collection.json` | Requests of the API Specification (`UT-10`) with saved example responses |
| `UCE Trade - Mock.postman_environment.json` | Mock server |
| `UCE Trade - QA.postman_environment.json` | `https://grupo7qa.programacionwebuce.net` |
| `UCE Trade - Production.postman_environment.json` | `https://grupo7prod.programacionwebuce.net` |

## How the team works with the contract

1. The contract is agreed first: API Specification in Confluence and `specs/US-XX`.
2. The contract is added to this collection as example responses, and the mock server returns them.
3. The front end develops against the mock while the back end is being built.
4. The back end documents the real endpoints with OpenAPI (Swagger). Any difference with the contract is fixed in the same pull request.

## Mock server

The Sprint 6 mock server is public and returns only fictional data. Its URL is already set in the `UCE Trade - Mock` environment:

`https://1c3848b5-ff5e-48cd-a118-662f5825accc.mock.pstmn.io`

To check it, import the collection and that environment, select the environment and send "Get Categories": it must return six categories.

To create it again: collection menu > More > Create mock server > Existing collection, choose the `UCE Trade - Mock` environment, leave "Make mock server private" unchecked, deploy it and update `base_url`.

## Use it from the web app

In `frontend/web-app/shell/.env.development` (not committed), set `VITE_API_URL` to the mock server URL and restart `npm run dev`.
The login still needs Keycloak; the public pages (Home, Explorer and search) do not.

## Request a specific example

Send the header `x-mock-response-name` with the exact name of the example, for instance `Catalog - 200 No results`.
Every example name must be unique in the collection.

## Not mocked yet

- "Get Venture by ID" and "Upload Venture Images": their responses are not defined in the API Specification.
- Folders 04 to 08 (chat, payments, notifications, dashboards, AI and GraphQL): outside Sprint 6.
