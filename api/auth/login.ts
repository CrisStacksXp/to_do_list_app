import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAuthErrorMessage, signInWithPassword } from '../../server/auth';
import { auth } from '../../server/firebase';
import { readBody, SESSION_MAX_AGE_MS, setSessionCookie } from '../../server/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const body = readBody(req);
  const { email, password } = body;

  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
  }

  try {
    const credential = await signInWithPassword(email, password);
    const sessionCookie = await auth.createSessionCookie(credential.idToken, {
      expiresIn: SESSION_MAX_AGE_MS,
    });

    setSessionCookie(res, sessionCookie);

    return res.status(200).json({
      uid: credential.localId,
      name: credential.displayName ?? null,
      email: credential.email ?? null,
    });
  } catch (error) {
    return res.status(401).json({ error: getAuthErrorMessage(error) });
  }
}
