import './app-shell.css';

import { APP_CONFIG } from '../../app.config';
import { BrandComponent } from '../../components/brand/brand';
import type { LayoutView, RouteContext } from '../../router/router.types';

/**
 * Estrutura principal das páginas autenticadas: cabeçalho, conteúdo e rodapé.
 */
export class AppShell implements LayoutView {
  render(content: string, context: RouteContext): string {
    const isTasksRoute = context.path.startsWith('/tasks');
    const currentPage = isTasksRoute ? ' aria-current="page"' : '';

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

            <a class="app-header__logout" href="/login" data-link>
              <i class="ph ph-sign-out" aria-hidden="true"></i>
              <span class="app-header__logout-label">Sair</span>
            </a>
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
}
