import { apiFetch } from './api';

export interface AuthUser {
  uid: string;
  name: string | null;
  email: string | null;
}

let currentUser: AuthUser | null = null;
const listeners = new Set<(user: AuthUser | null) => void>();

/**
 * O roteador espera esta promise para saber se há sessão antes de escolher
 * a rota. A sessão vive no cookie HttpOnly, então não há estado no navegador.
 */
export const authReady: Promise<AuthUser | null> = apiFetch<AuthUser>('/api/auth/me')
  .then((user) => {
    currentUser = user;
    return user;
  })
  .catch(() => {
    currentUser = null;
    return null;
  });

export function getCurrentUser(): AuthUser | null {
  return currentUser;
}

export function observeAuth(callback: (user: AuthUser | null) => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notify(user: AuthUser | null): void {
  currentUser = user;
  listeners.forEach((listener) => listener(user));
}

/**
 * Serviço de autenticação do front. Apenas repassa credenciais ao BFF;
 * nenhuma regra do Firebase fica no cliente.
 */
export const AuthService = {
  async register(name: string, email: string, password: string): Promise<AuthUser> {
    const user = await apiFetch<AuthUser>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });

    notify(user);
    return user;
  },

  async login(email: string, password: string): Promise<AuthUser> {
    const user = await apiFetch<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    notify(user);
    return user;
  },

  async logout(): Promise<void> {
    await apiFetch<{ ok: true }>('/api/auth/logout', { method: 'POST' });
    notify(null);
  },
};
