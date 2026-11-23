import { FirebaseError, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCGqEwzltngZeypK41CiGEm83R_pjXNYtw',
  authDomain: 'to-do-list-crud-1e671.firebaseapp.com',
  projectId: 'to-do-list-crud-1e671',
  storageBucket: 'to-do-list-crud-1e671.firebasestorage.app',
  messagingSenderId: '714452257688',
  appId: '1:714452257688:web:80e05fd91ff2ca3c3f79ed',
  measurementId: 'G-46ZS3MS8H0',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

/**
 * Resolve quando o Firebase entrega o primeiro estado de autenticação.
 * O roteador usa isso para não renderizar a rota errada antes de saber
 * se existe um usuário logado.
 */
export const authReady: Promise<User | null> = new Promise((resolve) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    unsubscribe();
    resolve(user);
  });
});

export function getCurrentUser(): User | null {
  return auth.currentUser;
}

export function observeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

function getAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    const messages: Record<string, string> = {
      'auth/email-already-in-use': 'Este e-mail já está cadastrado. Tente entrar.',
      'auth/invalid-email': 'O e-mail informado é inválido.',
      'auth/weak-password': 'A senha deve ter pelo menos 6 caracteres.',
      'auth/user-not-found': 'E-mail ou senha incorretos.',
      'auth/wrong-password': 'E-mail ou senha incorretos.',
      'auth/invalid-credential': 'E-mail ou senha incorretos.',
      'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente novamente.',
      'auth/network-request-failed': 'Falha de conexão. Verifique sua internet.',
    };

    return messages[error.code] ?? 'Não foi possível concluir a autenticação.';
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Não foi possível concluir a autenticação.';
}

/**
 * Serviço central de autenticação. Centralizar aqui evita espalhar regras
 * do Firebase pelas páginas e facilita trocar a implementação no futuro.
 */
export class AuthService {
  static async register(name: string, email: string, password: string): Promise<UserCredential> {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(credential.user, { displayName: name });

      await setDoc(doc(db, 'users', credential.user.uid), {
        name,
        email,
        createdAt: serverTimestamp(),
      });

      return credential;
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  static async login(email: string, password: string): Promise<UserCredential> {
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  static async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }
}