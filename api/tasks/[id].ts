import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { DocumentReference, DocumentSnapshot } from 'firebase-admin/firestore';
import { HandledError } from '../../server/auth';
import { db } from '../../server/firebase';
import { readBody, requireUser } from '../../server/http';
import { readTaskStatus, toTask } from '../../server/tasks';

async function getOwnedTask(
  id: string,
  uid: string,
  res: VercelResponse,
): Promise<{ ref: DocumentReference; snapshot: DocumentSnapshot } | null> {
  const ref = db.collection('tasks').doc(id);
  const snapshot = await ref.get();

  if (!snapshot.exists || snapshot.data()?.uid !== uid) {
    res.status(404).json({ error: 'Tarefa não encontrada.' });
    return null;
  }

  return { ref, snapshot };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'PATCH' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const uid = await requireUser(req, res);

  if (!uid) return;

  const rawId = req.query.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  if (!id) {
    return res.status(400).json({ error: 'Identificador da tarefa inválido.' });
  }

  try {
    const owned = await getOwnedTask(id, uid, res);

    if (!owned) return;

    if (req.method === 'DELETE') {
      await owned.ref.delete();
      return res.status(204).end();
    }

    const status = readTaskStatus(readBody(req));
    await owned.ref.update({ status });

    return res.status(200).json({ ...toTask(owned.snapshot), status });
  } catch (error) {
    if (!(error instanceof HandledError)) console.error('[tasks] erro ao alterar:', error);

    return res.status(400).json({
      error: error instanceof HandledError ? error.message : 'Não foi possível alterar a tarefa.',
    });
  }
}
