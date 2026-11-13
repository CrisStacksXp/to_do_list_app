import './auth-shell.css';

import { APP_CONFIG } from '../../app.config';
import { BrandComponent } from '../../components/brand/brand';
import type { LayoutView } from '../../router/router.types';

const FEATURES = [
  'Organize tarefas por status',
  'Acompanhe o que já concluiu',
  'Um painel simples e direto',
] as const;

/**
 * Estrutura das telas de autenticação. Em telas grandes exibe um painel
 * de apresentação ao lado do formulário; no mobile, apenas o formulário.
 */
export class AuthShell implements LayoutView {
  render(content: string): string {
    return /* html */ `
      <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>

      <div class="auth-shell">
        <aside class="auth-shell__aside" aria-label="Sobre o aplicativo">
          ${new BrandComponent({ href: '/login' }).render()}

          <div class="auth-shell__pitch">
            <p class="eyebrow">Foco no que importa</p>
            <p class="auth-shell__headline">
              Transforme a sua rotina em
              <span class="auth-shell__headline-accent">progresso.</span>
            </p>
            <p class="auth-shell__description">${APP_CONFIG.description}</p>

            <ul class="auth-shell__features">
              ${FEATURES.map(
                (feature) => /* html */ `
                  <li class="auth-shell__feature">
                    <i class="ph ph-check-circle" aria-hidden="true"></i>
                    <span>${feature}</span>
                  </li>
                `,
              ).join('')}
            </ul>
          </div>

          <p class="auth-shell__note">Simples, rápido e feito para o seu dia.</p>
        </aside>

        <main class="auth-shell__main" id="conteudo" tabindex="-1">
          <div class="auth-shell__content">
            <div class="auth-shell__mobile-brand">
              ${new BrandComponent({ href: '/login', compact: true }).render()}
            </div>

            ${content}

            <p class="auth-shell__footer">
              ${APP_CONFIG.name} © ${new Date().getFullYear()}
            </p>
          </div>
        </main>
      </div>
    `;
  }
}
