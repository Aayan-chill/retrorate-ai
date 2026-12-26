import express from 'express';
import admin from 'firebase-admin';
import { requireAuth } from '../middleware/firebaseAuth';

const router = express.Router();

// POST /api/scans/consume { sessionId }
router.post('/scans/consume', requireAuth, async (req, res) => {
  try {
    const uid = (req as any).uid as string;
    const { sessionId } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'sessionId required' });

    const db = admin.firestore();
    const sessionRef = db.collection(process.env.SESSIONS_COLLECTION || 'sessions').doc(sessionId);
    const userRef = db.collection('users').doc(uid);

    await db.runTransaction(async (tx) => {
      const sessDoc = await tx.get(sessionRef);
      if (!sessDoc.exists) throw { status: 404, message: 'Session not found' };
      const sess = sessDoc.data() as any;
      if (sess.scanConsumed) throw { status: 409, message: 'Scan already consumed for this session' };
      if (sess.ownerUid && sess.ownerUid !== uid) throw { status: 403, message: 'Not owner of this session' };

      const userDoc = await tx.get(userRef);
      let scans = 0;
      if (!userDoc.exists) {
        // new users get free scans
        scans = Number(process.env.INITIAL_FREE_SCANS || process.env.INITIAL_FREE_CREDITS || '3');
        // write both fields for compatibility
        tx.set(userRef, { scans, credits: scans, createdAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      } else {
        const data = userDoc.data() as any;
        scans = Number(data.scans || data.credits || 0);
      }

      if (scans <= 0) throw { status: 402, message: 'Insufficient scans' };

      // decrement and mark session consumed — decrement both fields to stay in sync
      tx.update(userRef, { scans: admin.firestore.FieldValue.increment(-1), credits: admin.firestore.FieldValue.increment(-1) });
      tx.update(sessionRef, { scanConsumed: true, consumedBy: uid, consumedAt: admin.firestore.FieldValue.serverTimestamp() });

      // add a small record for auditing
      const consumptionRef = userRef.collection('consumptions').doc();
      tx.set(consumptionRef, { sessionId, consumedAt: admin.firestore.FieldValue.serverTimestamp(), amount: 1 });
    });

    const updated = await admin.firestore().collection('users').doc(uid).get();
    return res.json({ success: true, scans: updated.data()?.scans ?? 0 });
  } catch (err: any) {
    const status = err?.status || 500;
    const message = err?.message || 'Failed to consume scan';
    return res.status(status).json({ error: message });
  }
});

export default router;
