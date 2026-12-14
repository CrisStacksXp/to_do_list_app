import type { VercelRequest, VercelResponse } from '@vercel/node';
import { HandledError } from '../../server/auth';
import { db } from '../../server/firebase';
import { readBody, requireUser } from '../../server/http';
import { readTaskInput, toTask } from '../../server/tasks';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const uid = await requireUser(req, res);

  if (!uid) return;

  if (req.method === 'GET') {
    try {
      const snapshot = await db.collection('tasks').where('uid', '==', uid).get();
      const tasks = snapshot.docs
        .sort((a, b) => Number(b.data().createdAt ?? 0) - Number(a.data().createdAt ?? 0))
        .map(toTask);

      return res.status(200).json(tasks);
    } catch {
      return res.status(500).json({ error: 'Não foi possível carregar as tarefas.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { title, description } = readTaskInput(readBody(req));
      const taskRef = await db.collection('tasks').add({
        uid,
        title,
        description,
        status: 'todo',
        createdAt: Date.now(),
      });

      return res.status(201).json({
        id: taskRef.id,
        title,
        description,
        status: 'todo',
      });
    } catch (error) {
      if (!(error instanceof HandledError)) console.error('[tasks] erro ao criar:', error);

      return res.status(400).json({
        error: error instanceof HandledError ? error.message : 'Não foi possível criar a tarefa.',
      });
    }
  }

  return res.status(500).json({ error: 'Não foi possível concluir a solicitação.' });
}
