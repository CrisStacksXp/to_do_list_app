import type { VercelRequest, VercelResponse } from '@vercel/node';
import { auth } from './firebase';

export const SESSION_COOKIE = 'foco_session';
export const SESSION_MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000;

const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
const cookieAttributes = `Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;

function readCookie(req: VercelRequest, name: string): string | null {
  const header = req.headers.cookie;

  if (!header) return null;

  for (const part of header.split(';')) {
    const [key, ...value] = part.trim().split('=');

    if (key === name) {
      try {
        return decodeURIComponent(value.join('='));
      } catch {
        return null;
      }
    }
  }

  return null;
}

export function getSessionCookie(req: VercelRequest): string | null {
  return readCookie(req, SESSION_COOKIE);
}

export function readBody(req: VercelRequest): Record<string, unknown> {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  return (req.body ?? {}) as Record<string, unknown>;
}

export function setSessionCookie(res: VercelResponse, value: string): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${value}; ${cookieAttributes}; Max-Age=${Math.floor(SESSION_MAX_AGE_MS / 1000)}`,
  );
}

export function clearSessionCookie(res: VercelResponse): void {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; ${cookieAttributes}; Max-Age=0`);
}

/**
 * Porta única de acesso às rotas privadas. Verifica o cookie de sessão no
 * Admin SDK e devolve o uid; quando falha, já responde 401 ao cliente.
 */
export async function requireUser(req: VercelRequest, res: VercelResponse): Promise<string | null> {
  const cookie = getSessionCookie(req);

  if (!cookie) {
    res.status(401).json({ error: 'Entre na sua conta para continuar.' });
    return null;
  }

  try {
    return (await auth.verifySessionCookie(cookie, true)).uid;
  } catch {
    clearSessionCookie(res);
    res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
    return null;
  }
}
