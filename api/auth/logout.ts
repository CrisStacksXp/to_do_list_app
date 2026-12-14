import type { VercelRequest, VercelResponse } from '@vercel/node';
import { auth } from '../../server/firebase';
import { clearSessionCookie, getSessionCookie } from '../../server/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const cookie = getSessionCookie(req);

  if (cookie) {
    try {
      const decoded = await auth.verifySessionCookie(cookie);
      await auth.revokeRefreshTokens(decoded.uid);
    } catch {
      // Cookie inválido/expirado: apenas removemos o cookie local abaixo.
    }
  }

  clearSessionCookie(res);

  return res.status(200).json({ ok: true });
}
