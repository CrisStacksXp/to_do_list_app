import './brand.css';

import { APP_CONFIG } from '../../app.config';
import { escapeHtml } from '../../utils/html';

interface BrandComponentOptions {
  href?: string;
  compact?: boolean;
}

export class BrandComponent {
  private readonly href: string;
  private readonly compact: boolean;

  constructor({ href = '/tasks', compact = false }: BrandComponentOptions = {}) {
    this.href = href;
    this.compact = compact;
  }

  render(): string {
    return /* html */ `
      <a
        class="brand"
        href="${escapeHtml(this.href)}"
        data-link
        aria-label="${escapeHtml(APP_CONFIG.name)} — página inicial"
      >
        <span class="brand__mark" aria-hidden="true">
          <i class="ph ph-check-fat"></i>
        </span>
        <span class="brand__text">
          <span class="brand__name">${escapeHtml(APP_CONFIG.name)}</span>
          ${
            this.compact
              ? ''
              : `<span class="brand__tagline">${escapeHtml(APP_CONFIG.tagline)}</span>`
          }
        </span>
      </a>
    `;
  }
}
