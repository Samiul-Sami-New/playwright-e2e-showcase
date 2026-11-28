import { test, expect, type APIRequestContext } from '@playwright/test';
import { requireEnv } from '../../utils/env';

const newBooking = {
  firstname: 'Test',
  lastname: 'Buyer',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-14' },
  additionalneeds: 'Breakfast',
};

async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', {
    data: { username: requireEnv('BOOKER_USERNAME'), password: requireEnv('BOOKER_PASSWORD') },
  });
  expect(response.ok()).toBeTruthy();
  const { token } = await response.json();
  expect(token).toBeTruthy();
  return token;
}

// One booking goes through its full life: create, read, update, delete.
test.describe.serial('Booking API lifecycle', () => {
  let bookingId: number;
  let token: string;

  test.beforeAll(async ({ request }) => {
    token = await getToken(request);
  });

  test('POST /booking creates a booking', async ({ request }) => {
    const response = await request.post('/booking', { data: newBooking });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toEqual(newBooking);
    bookingId = body.bookingid;
  });

  test('GET /booking/:id returns the same data', async ({ request }) => {
    const response = await request.get(`/booking/${bookingId}`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(newBooking);
  });

  test('PATCH without a token is refused', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, { data: { firstname: 'Hacker' } });

    expect(response.status()).toBe(403);
  });

  test('PATCH with a token updates only the given fields', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
      data: { totalprice: 200, additionalneeds: 'Late checkout' },
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...newBooking, totalprice: 200, additionalneeds: 'Late checkout' });
  });

  test('DELETE removes the booking', async ({ request }) => {
    const response = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(response.status()).toBe(201);

    const after = await request.get(`/booking/${bookingId}`);
    expect(after.status()).toBe(404);
  });
});

test('POST /auth rejects wrong credentials', async ({ request }) => {
  const response = await request.post('/auth', { data: { username: 'admin', password: 'wrong' } });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ reason: 'Bad credentials' });
});
