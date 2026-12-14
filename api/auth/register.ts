import type { VercelRequest, VercelResponse } from '@vercel/node';
import { FieldValue } from 'firebase-admin/firestore';
import { getAuthErrorMessage, signInWithPassword } from '../../server/auth';
import { auth, db } from '../../server/firebase';
import { readBody, SESSION_MAX_AGE_MS, setSessionCookie } from '../../server/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const body = readBody(req);
  const { name, email, password } = body;

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email ||
    !password
  ) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  let createdUid: string | null = null;

  try {
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name.trim(),
    });
    createdUid = userRecord.uid;

    await db.collection('users').doc(userRecord.uid).set({
      name: name.trim(),
      email,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Mesmo fluxo do login: o cookie é emitido aqui para não exigir um
    // segundo request do navegador depois do cadastro.
    const credential = await signInWithPassword(email, password);
    const sessionCookie = await auth.createSessionCookie(credential.idToken, {
      expiresIn: SESSION_MAX_AGE_MS,
    });

    setSessionCookie(res, sessionCookie);

    return res.status(201).json({
      uid: userRecord.uid,
      name: name.trim(),
      email,
    });
  } catch (error) {
    if (createdUid) {
      await auth.deleteUser(createdUid).catch(() => undefined);
    }

    return res.status(400).json({ error: getAuthErrorMessage(error) });
  }
}
