import crypto from 'crypto';
import { paymentsWebhookHandler } from '../src/routes/payments';

const body = Buffer.from(JSON.stringify({ event: 'payment.failed' }));
const sign = (secret: string) => crypto.createHmac('sha256', secret).update(body).digest('hex');

async function call(signature: string) {
  const res: any = {
    status: jest.fn(() => res),
    send: jest.fn(() => res),
    json: jest.fn(() => res),
  };
  await paymentsWebhookHandler({ body, headers: { 'x-razorpay-signature': signature } } as any, res);
  return res.status.mock.calls[0][0];
}

describe('payments webhook', () => {
  const original = process.env.RAZORPAY_WEBHOOK_SECRET;
  afterEach(() => {
    if (original === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
    else process.env.RAZORPAY_WEBHOOK_SECRET = original;
  });

  test('refuses every request when no secret is configured', async () => {
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
    expect(await call(sign(''))).toBe(503);
  });

  test('rejects a wrong signature', async () => {
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test-secret';
    expect(await call(sign('another-secret'))).toBe(400);
  });

  test('accepts a correctly signed event', async () => {
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test-secret';
    expect(await call(sign('test-secret'))).toBe(200);
  });
});
