import express from 'express';
import admin from 'firebase-admin';
import { requireAuth } from '../middleware/firebaseAuth';

const router = express.Router();

router.get('/user', requireAuth, async (req, res) => {
  try {
    const uid = (req as any).uid as string;
    const doc = await admin.firestore().collection('users').doc(uid).get();
    const data = doc.exists ? doc.data() : { scans: Number(process.env.INITIAL_FREE_SCANS || process.env.INITIAL_FREE_CREDITS || '3') };
    res.json({ uid, ...data });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router;
