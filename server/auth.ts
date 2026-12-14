/** Erro já traduzido para o usuário; evita vazar detalhes internos do servidor. */
export class HandledError extends Error {}

const AUTH_MESSAGES: Readonly<Record<string, string>> = {
  'auth/email-already-exists': 'Este e-mail já está cadastrado. Tente entrar.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado. Tente entrar.',
  'auth/invalid-email': 'O e-mail informado é inválido.',
  'auth/weak-password': 'A senha deve ter pelo menos 6 caracteres.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/user-disabled': 'Esta conta foi desativada.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente novamente.',
  EMAIL_NOT_FOUND: 'E-mail ou senha incorretos.',
  INVALID_PASSWORD: 'E-mail ou senha incorretos.',
  INVALID_EMAIL: 'O e-mail informado é inválido.',
  USER_DISABLED: 'Esta conta foi desativada.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Muitas tentativas. Aguarde um pouco e tente novamente.',
};

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof HandledError) return error.message;

  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  if (code && AUTH_MESSAGES[code]) return AUTH_MESSAGES[code];

  console.error('[auth] erro não tratado:', error);
  return 'Não foi possível concluir a autenticação.';
}

interface SignInResult {
  idToken: string;
  localId: string;
  displayName?: string;
  email?: string;
}

/**
 * A checagem de senha acontece no servidor pela API REST do Firebase Auth.
 * A chave web fica apenas no ambiente do back-end; o navegador nunca a recebe.
 */
export async function signInWithPassword(email: string, password: string): Promise<SignInResult> {
  const apiKey = process.env.FIREBASE_API_KEY;

  if (!apiKey) {
    throw new HandledError('Autenticação não configurada no servidor.');
  }

  let response: Response;

  try {
    response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );
  } catch {
    throw new HandledError('Falha de conexão. Tente novamente.');
  }

  const data = (await response.json().catch(() => null)) as
    | { idToken?: string; localId?: string; displayName?: string; email?: string; error?: { message?: string } }
    | null;

  if (!response.ok) {
    const code = data?.error?.message ?? '';
    throw new HandledError(AUTH_MESSAGES[code] ?? 'E-mail ou senha incorretos.');
  }

  if (!data?.idToken || !data.localId) {
    throw new HandledError('Não foi possível entrar. Tente novamente.');
  }

  return {
    idToken: data.idToken,
    localId: data.localId,
    displayName: data.displayName,
    email: data.email,
  };
}
