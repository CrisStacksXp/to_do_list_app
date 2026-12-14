import type { VercelRequest, VercelResponse } from '@vercel/node';
import { auth } from '../../server/firebase';
import { requireUser } from '../../server/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const uid = await requireUser(req, res);

  if (!uid) return;

  try {
    const userRecord = await auth.getUser(uid);

    return res.status(200).json({
      uid,
      name: userRecord.displayName ?? null,
      email: userRecord.email ?? null,
    });
  } catch {
    return res.status(401).json({ error: 'Não foi possível identificar o usuário.' });
  }
}
