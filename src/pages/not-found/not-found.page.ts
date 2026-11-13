import './not-found.page.css';

import type { PageView } from '../../router/router.types';

export class NotFoundPage implements PageView {
  render(): string {
    return /* html */ `
      <main class="not-found" id="conteudo">
        <section class="not-found__card" aria-labelledby="not-found-title">
          <p class="not-found__code" aria-hidden="true">404</p>
          <h1
            class="not-found__title"
            id="not-found-title"
            data-page-title
            tabindex="-1"
          >
            Página não encontrada
          </h1>
          <p class="not-found__description">
            O endereço que você tentou acessar não existe ou foi movido.
          </p>
          <a class="not-found__link" href="/tasks" data-link>
            <i class="ph ph-arrow-left" aria-hidden="true"></i>
            Voltar para as tarefas
          </a>
        </section>
      </main>
    `;
  }
}
