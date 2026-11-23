import './app-shell.css';

import { APP_CONFIG } from '../../app.config';
import { BrandComponent } from '../../components/brand/brand';
import type { Cleanup, LayoutView, RouteContext } from '../../router/router.types';
import { AuthService, getCurrentUser } from '../../services/firebase.services';
import { escapeHtml } from '../../utils/html';

/**
 * Estrutura principal das páginas autenticadas: cabeçalho, conteúdo e rodapé.
 */
export class AppShell implements LayoutView {
  render(content: string, context: RouteContext): string {
    const isTasksRoute = context.path.startsWith('/tasks');
    const currentPage = isTasksRoute ? ' aria-current="page"' : '';
    const user = getCurrentUser();
    const displayName = user?.displayName?.trim() || user?.email || 'Conta';

    return /* html */ `
      <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>

      <div class="app-shell">
        <header class="app-header">
          <div class="app-header__inner">
            ${new BrandComponent().render()}

            <nav class="app-nav" aria-label="Navegação principal">
              <ul class="app-nav__list">
                <li>
                  <a class="app-nav__link" href="/tasks" data-link${currentPage}>
                    <i class="ph ph-list-checks" aria-hidden="true"></i>
                    <span>Tarefas</span>
                  </a>
                </li>
              </ul>
            </nav>

            <div class="app-header__user">
              <span class="app-header__user-name" title="${escapeHtml(displayName)}">
                ${escapeHtml(displayName)}
              </span>
              <button class="app-header__logout" type="button" data-action="logout">
                <i class="ph ph-sign-out" aria-hidden="true"></i>
                <span class="app-header__logout-label">Sair</span>
              </button>
            </div>
          </div>
        </header>

        <main class="app-main" id="conteudo" tabindex="-1">
          ${content}
        </main>

        <footer class="app-footer">
          <p>${APP_CONFIG.name} · ${APP_CONFIG.tagline}</p>
        </footer>
      </div>
    `;
  }

  mount(root: HTMLElement, context: RouteContext): Cleanup | void {
    const logoutButton = root.querySelector<HTMLButtonElement>('[data-action="logout"]');

    if (!logoutButton) return;

    const handleLogout = async (): Promise<void> => {
      logoutButton.disabled = true;

      try {
        await AuthService.logout();
        context.navigate('/login');
      } catch {
        logoutButton.disabled = false;
      }
    };

    logoutButton.addEventListener('click', handleLogout);

    return () => logoutButton.removeEventListener('click', handleLogout);
  }
}

