import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/firebaseAuth';

const router = express.Router();

const PACKAGES: Record<string, { amount: number; scans: number; label: string }> = {
  one: { amount: 12, scans: 1, label: '1 scan' },
  pack5: { amount: 49, scans: 5, label: '5 scans' },
  pack9: { amount: 67, scans: 9, label: '9 scans' },
  pack50: { amount: 249, scans: 50, label: '50 scans' },
};

function createRazorClient() {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
  });
}

// Create order for a package
router.post('/payments/create-order', requireAuth, async (req, res) => {
  try {
    const uid = (req as any).uid as string;
    const { pkg } = req.body;
    if (!pkg || !PACKAGES[pkg]) return res.status(400).json({ error: 'Invalid package' });

    // Ensure Razorpay creds are configured
    const keyId = process.env.RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!keyId || !keySecret) {
      console.error('create-order blocked: Razorpay credentials missing (RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET)');
      return res.status(503).json({ error: 'Payments are not configured on the server. Please contact the administrator.' });
    }

    const config = PACKAGES[pkg];
    const amountPaise = Math.round(config.amount * 100);

    const razor = createRazorClient();
    // Razorpay requires receipt length <= 40 chars. Create a compact receipt.
    const receipt = `receipt_${uuidv4().replace(/-/g, '').slice(0, 30)}`; // ~38 chars total

    console.log('creating razorpay order', { uid, pkg, amountPaise, receipt });

    const order = await razor.orders.create({ amount: amountPaise, currency: 'INR', receipt, notes: { uid, pkg, scans: String(config.scans) } });

    // record purchase intent
    await admin.firestore().collection('purchases').doc(order.id).set({
      orderId: order.id,
      uid,
      pkg,
      scans: config.scans,
      amount: config.amount,
      status: 'created',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.json({ order });
  } catch (err: any) {
    console.error('create-order failed:', err?.message || err);
    // Surface Razorpay error when available
    const message = err?.message || 'Failed to create order';
    return res.status(500).json({ error: message });
  }
});

// Razorpay webhook handler — exported so it can be registered before global body parsers
export async function paymentsWebhookHandler(req: express.Request, res: express.Response) {
  try {
    // raw body is expected to be a Buffer (express.raw middleware applied on the route)
    const raw = req.body as Buffer;
    const sig = (req.headers['x-razorpay-signature'] || '') as string;
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    // Without a secret the HMAC below could be forged, so refuse the request.
    if (!secret) return res.status(503).send('payments are not configured');

    // Verify HMAC using raw body
    const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
    if (sig !== expected) {
      console.warn('Invalid razorpay webhook signature');
      return res.status(400).send('invalid signature');
    }

    // Only after signature verification, parse JSON
    const payload = JSON.parse(raw.toString('utf8'));
    const event = payload.event;

    if (event === 'payment.captured' || event === 'order.paid') {
      const payment = ((payload as any).payload?.payment?.entity) || null;
      const orderId = payment?.order_id || ((payload as any).payload?.order?.entity?.id);
      if (!orderId) return res.status(400).json({ error: 'missing order id' });

      const purchasesRef = admin.firestore().collection('purchases').doc(orderId);
      const p = await purchasesRef.get();
      if (!p.exists) {
        // unknown order — create a record to avoid losing info
        await purchasesRef.set({ orderId, status: 'paid-unknown', raw: payload, createdAt: admin.firestore.FieldValue.serverTimestamp() });
        return res.status(200).json({ received: true });
      }

      const purchase = p.data() as any;
      if (purchase.status === 'paid') return res.status(200).json({ received: true }); // idempotent

      // mark paid and credit user
      await purchasesRef.update({ status: 'paid', paymentId: payment?.id || null, paidAt: admin.firestore.FieldValue.serverTimestamp(), raw: payload });

      const uid = purchase.uid;
      const scans = Number(purchase.scans || 0);
      if (uid && scans > 0) {
        // update both `scans` and `credits` for backward compatibility so UI updates immediately
        await admin.firestore().collection('users').doc(uid).set({
          scans: admin.firestore.FieldValue.increment(scans),
          credits: admin.firestore.FieldValue.increment(scans),
        }, { merge: true });
        console.log('Applied purchase to user', { uid, scans });
      }
    }

    // Always respond 200 on success so Razorpay considers the webhook delivered
    return res.status(200).json({ received: true });
  } catch (err: any) {
    console.error('Webhook error:', err?.message || err);
    // Return 500 for visibility; Razorpay may retry. We keep this explicit.
    return res.status(500).send('error');
  }
}

export default router;
