import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// UT-161: Basic k6 load test against the UCE Trade API (auth and ventures endpoints).
// Supports unauthenticated CI runs (validating RFC 7807 400/401 contracts under load)
// as well as authenticated runs when AUTH_TOKEN is provided.

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8081';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || '';

const unexpectedErrors = new Rate('unexpected_errors');

const expect200 = http.expectedStatuses(200);
const expect400 = http.expectedStatuses(400);
const expectAuthOr401 = http.expectedStatuses(AUTH_TOKEN ? 200 : 401);

export const options = {
    stages: [
        { duration: '5s', target: 10 },
        { duration: '10s', target: 20 },
        { duration: '5s', target: 0 },
    ],
    thresholds: {
        http_req_failed: ['rate<0.01'],
        unexpected_errors: ['rate<0.01'],
        checks: ['rate>0.99'],
        http_req_duration: ['p(95)<500', 'p(99)<1000'],
        'http_req_duration{group:::auth}': ['p(95)<500'],
        'http_req_duration{group:::ventures}': ['p(95)<500'],
    },
};

function authHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (AUTH_TOKEN) {
        headers.Authorization = `Bearer ${AUTH_TOKEN}`;
    }
    return headers;
}

export default function () {
    group('health', () => {
        const res = http.get(`${BASE_URL}/actuator/health`, {
            responseCallback: expect200,
            tags: { endpoint: 'health' },
        });
        const ok = check(res, {
            'health returns 200': (r) => r.status === 200,
            'health status is UP': (r) => r.json('status') === 'UP',
        });
        unexpectedErrors.add(!ok);
    });

    group('auth', () => {
        const invalidRegisterPayload = JSON.stringify({
            fullName: '',
            email: 'invalid-email',
            password: 'short',
            accountType: 'STUDENT',
        });
        const registerRes = http.post(`${BASE_URL}/api/v1/auth/register`, invalidRegisterPayload, {
            headers: { 'Content-Type': 'application/json' },
            responseCallback: expect400,
            tags: { endpoint: 'auth_register_validation' },
        });
        const registerOk = check(registerRes, {
            'register validation returns 400': (r) => r.status === 400,
            'register validation returns VALIDATION_ERROR': (r) => r.json('code') === 'VALIDATION_ERROR',
        });
        unexpectedErrors.add(!registerOk);

        const expectedSyncStatus = AUTH_TOKEN ? 200 : 401;
        const syncRes = http.post(`${BASE_URL}/api/v1/auth/sync`, null, {
            headers: authHeaders(),
            responseCallback: expectAuthOr401,
            tags: { endpoint: 'auth_sync' },
        });
        const syncOk = check(syncRes, {
            [`auth sync returns ${expectedSyncStatus}`]: (r) => r.status === expectedSyncStatus,
        });
        unexpectedErrors.add(!syncOk);
    });

    group('ventures', () => {
        const expectedStatus = AUTH_TOKEN ? 200 : 401;

        const myVenturesRes = http.get(`${BASE_URL}/api/v1/ventures/me`, {
            headers: authHeaders(),
            responseCallback: expectAuthOr401,
            tags: { endpoint: 'ventures_me' },
        });
        const myVenturesOk = check(myVenturesRes, {
            [`ventures/me returns ${expectedStatus}`]: (r) => r.status === expectedStatus,
        });
        unexpectedErrors.add(!myVenturesOk);

        const commissionRes = http.get(`${BASE_URL}/api/v1/config/commission`, {
            headers: authHeaders(),
            responseCallback: expectAuthOr401,
            tags: { endpoint: 'config_commission' },
        });
        const commissionOk = check(commissionRes, {
            [`config/commission returns ${expectedStatus}`]: (r) => r.status === expectedStatus,
        });
        unexpectedErrors.add(!commissionOk);
    });

    sleep(0.2);
}
