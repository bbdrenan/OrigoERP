import http from 'k6/http';
import { check, group, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 10 },   // Ramp-up to 10 users
    { duration: '5m', target: 50 },   // Ramp-up to 50 users
    { duration: '5m', target: 100 },  // Ramp-up to 100 users
    { duration: '5m', target: 50 },   // Ramp-down to 50 users
    { duration: '5m', target: 10 },   // Ramp-down to 10 users
    { duration: '1m', target: 0 },    // Ramp-down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.1'],
  },
};

const BASE_URL = 'http://localhost:3000';
let authToken = '';

export default function () {
  // 1. Login
  group('Authentication', () => {
    const loginRes = http.post(`${BASE_URL}/api/auth/login`, {
      email: `user${__VU}@test.com`,
      password: 'password123',
    });

    check(loginRes, {
      'login status is 200': (r) => r.status === 200,
      'login returns token': (r) => r.json('token') !== null,
    });

    if (loginRes.status === 200) {
      authToken = loginRes.json('token');
    }
  });

  sleep(1);

  // 2. Get Products
  group('Products', () => {
    const headers = {
      Authorization: `Bearer ${authToken}`,
    };

    const getRes = http.get(`${BASE_URL}/api/products`, { headers });

    check(getRes, {
      'get products status is 200': (r) => r.status === 200,
      'products response time < 200ms': (r) => r.timings.duration < 200,
    });

    sleep(1);

    // Create Product
    const createRes = http.post(
      `${BASE_URL}/api/products`,
      {
        name: `Product ${__VU}-${Date.now()}`,
        sku: `SKU-${__VU}-${Date.now()}`,
        price: 99.99,
        quantity: 100,
      },
      { headers }
    );

    check(createRes, {
      'create product status is 200': (r) => r.status === 200,
      'product created': (r) => r.json('id') !== null,
    });
  });

  sleep(1);

  // 3. Create Sales
  group('Sales', () => {
    const headers = {
      Authorization: `Bearer ${authToken}`,
    };

    const saleRes = http.post(
      `${BASE_URL}/api/sales`,
      {
        items: [
          {
            productId: 1,
            quantity: 5,
            price: 99.99,
          },
        ],
        total: 499.95,
      },
      { headers }
    );

    check(saleRes, {
      'create sale status is 200': (r) => r.status === 200,
      'sale created': (r) => r.json('id') !== null,
    });

    sleep(1);

    // Get Sales
    const getSalesRes = http.get(`${BASE_URL}/api/sales`, { headers });

    check(getSalesRes, {
      'get sales status is 200': (r) => r.status === 200,
      'sales response time < 300ms': (r) => r.timings.duration < 300,
    });
  });

  sleep(1);

  // 4. Sync Operations
  group('Sync', () => {
    const headers = {
      Authorization: `Bearer ${authToken}`,
    };

    const syncRes = http.get(`${BASE_URL}/api/sync/status`, { headers });

    check(syncRes, {
      'sync status is 200': (r) => r.status === 200,
      'sync response time < 100ms': (r) => r.timings.duration < 100,
    });
  });

  sleep(2);
}

export function handleSummary(data) {
  return {
    'summary.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
