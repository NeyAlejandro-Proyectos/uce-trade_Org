#!/usr/bin/env bash
# UT-182: Seeds ephemeral E2E users (student, client, admin) in the CI Keycloak realm.
# Uses throwaway passwords passed via environment variables; never used in QA or PROD.
set -euo pipefail

KEYCLOAK_URL="${KEYCLOAK_URL:-http://localhost/auth}"
KEYCLOAK_REALM="${KEYCLOAK_REALM:-uce-trade}"
KEYCLOAK_ADMIN="${KEYCLOAK_ADMIN:-admin}"
KEYCLOAK_ADMIN_PASSWORD="${KEYCLOAK_ADMIN_PASSWORD:-ci-admin-password}"

ADMIN_TOKEN=$(curl -fsS -X POST "${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=admin-cli" \
  -d "grant_type=password" \
  -d "username=${KEYCLOAK_ADMIN}" \
  -d "password=${KEYCLOAK_ADMIN_PASSWORD}" | jq -r '.access_token')

if [ -z "${ADMIN_TOKEN}" ] || [ "${ADMIN_TOKEN}" = "null" ]; then
  echo "Failed to obtain Keycloak admin access token" >&2
  exit 1
fi

seed_user() {
  local email="$1"
  local password="$2"
  local first_name="$3"
  local last_name="$4"
  local role_name="$5"

  local payload
  payload=$(jq -n \
    --arg email "${email}" \
    --arg first "${first_name}" \
    --arg last "${last_name}" \
    --arg pass "${password}" \
    '{
      username: $email,
      email: $email,
      firstName: $first,
      lastName: $last,
      enabled: true,
      emailVerified: true,
      credentials: [{ type: "password", value: $pass, temporary: false }]
    }')

  local status
  status=$(curl -sS -o /dev/null -w "%{http_code}" -X POST \
    "${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}/users" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" \
    -H "Content-Type: application/json" \
    -d "${payload}")

  if [ "${status}" != "201" ] && [ "${status}" != "409" ]; then
    echo "Failed to create user ${email} (HTTP ${status})" >&2
    exit 1
  fi

  local user_id
  user_id=$(curl -fsS -G \
    "${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}/users" \
    --data-urlencode "email=${email}" \
    --data-urlencode "exact=true" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" | jq -r '.[0].id')

  local role_json
  role_json=$(curl -fsS \
    "${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}/roles/${role_name}" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}")

  curl -fsS -X POST \
    "${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}/users/${user_id}/role-mappings/realm" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" \
    -H "Content-Type: application/json" \
    -d "[${role_json}]"

  echo "Seeded E2E user ${email} with role ${role_name}"
}

seed_user "${E2E_STUDENT_EMAIL}" "${E2E_STUDENT_PASSWORD}" "E2E" "Student" "UCE_STUDENT"
seed_user "${E2E_CLIENT_EMAIL}" "${E2E_CLIENT_PASSWORD}" "E2E" "Client" "UCE_CLIENT"
seed_user "${E2E_ADMIN_EMAIL}" "${E2E_ADMIN_PASSWORD}" "E2E" "Admin" "UCE_ADMIN"
