import { AppShell } from '../layouts/app-shell/app-shell';
import { AuthShell } from '../layouts/auth-shell/auth-shell';
import { LoginPage } from '../pages/login/login.page';
import { NotFoundPage } from '../pages/not-found/not-found.page';
import { RegisterPage } from '../pages/register/register.page';
import { TasksPage } from '../pages/tasks/tasks.page';
import type { RouteDefinition } from './router.types';

const appShell = new AppShell();
const authShell = new AuthShell();

/**
 * Tabela de rotas da aplicação. Cada rota combina um layout reutilizável
 * com uma página e um título. A rota curinga `*` deve permanecer por último.
 */
export const routes: readonly RouteDefinition[] = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    title: 'Entrar',
    layout: authShell,
    guard: 'guest',
    render: ({ navigate }) => new LoginPage(navigate),
  },
  {
    path: '/register',
    title: 'Criar conta',
    layout: authShell,
    guard: 'guest',
    render: ({ navigate }) => new RegisterPage(navigate),
  },
  {
    path: '/tasks',
    title: 'Minhas tarefas',
    layout: appShell,
    guard: 'protected',
    render: () => new TasksPage(),
  },
  {
    path: '*',
    title: 'Página não encontrada',
    render: () => new NotFoundPage(),
  },
];
