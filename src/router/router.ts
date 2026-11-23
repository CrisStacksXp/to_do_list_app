import { NotFoundPage } from '../pages/not-found/not-found.page';
import { getCurrentUser } from '../services/firebase.services';
import { isRedirectRoute } from './router.types';
import type {
  Cleanup,
  PageView,
  RouteContext,
  RouteDefinition,
  ViewRoute,
} from './router.types';

interface RouterOptions {
  root: HTMLElement;
  routes: readonly RouteDefinition[];
  appName: string;
  notFoundTitle?: string;
}

interface RouteMatch {
  route: RouteDefinition;
  params: Record<string, string>;
}

function normalizePath(pathname: string): string {
  if (pathname.length > 1) {
    return pathname.replace(/\/+$/, '');
  }

  return pathname;
}

/**
 * Converte `/tarefas/:id` em um mapa de parâmetros quando o caminho combina.
 * Retorna `null` quando não há correspondência.
 */
function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  if (pattern === '*') {
    return {};
  }

  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params: Record<string, string> = {};

  for (let index = 0; index < patternParts.length; index += 1) {
    const patternPart = patternParts[index];
    const pathPart = pathParts[index];

    if (patternPart.startsWith(':')) {
      if (!pathPart) return null;

      try {
        params[patternPart.slice(1)] = decodeURIComponent(pathPart);
      } catch {
        return null;
      }

      continue;
    }

    if (patternPart !== pathPart) {
      return null;
    }
  }

  return params;
}

function buildPath(url: URL): string {
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Roteador SPA baseado em History API.
 *
 * - Rotas declarativas, com layouts e redirecionamentos.
 * - Intercepta apenas links internos marcados com `data-link`.
 * - Executa os cleanups das páginas antes de cada render.
 */
export class Router {
  private readonly root: HTMLElement;
  private readonly routes: readonly RouteDefinition[];
  private readonly appName: string;
  private readonly notFoundTitle: string;

  private cleanups: Cleanup[] = [];
  private hasRendered = false;

  private readonly handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const target = event.target;

    if (!(target instanceof Element)) return;

    const anchor = target.closest<HTMLAnchorElement>('a[data-link]');

    if (!anchor) return;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.hasAttribute('download')) return;

    const url = new URL(anchor.href, window.location.href);

    if (url.origin !== window.location.origin) return;

    event.preventDefault();
    this.navigate(buildPath(url));
  };

  private readonly handlePopState = (): void => {
    this.render();
  };

  constructor({ root, routes, appName, notFoundTitle = 'Página não encontrada' }: RouterOptions) {
    this.root = root;
    this.routes = routes;
    this.appName = appName;
    this.notFoundTitle = notFoundTitle;
  }

  start(): void {
    document.addEventListener('click', this.handleClick);
    window.addEventListener('popstate', this.handlePopState);
    this.render();
  }

  /**
   * Reavalia a rota atual. Útil quando o estado de autenticação muda
   * sem uma navegação explícita (login, logout, expiração de sessão).
   */
  refresh(): void {
    this.render();
  }

  destroy(): void {
    this.dispose();
    document.removeEventListener('click', this.handleClick);
    window.removeEventListener('popstate', this.handlePopState);
  }

  navigate(to: string): void {
    const url = new URL(to, window.location.href);

    if (url.origin !== window.location.origin) {
      window.location.assign(url.toString());
      return;
    }

    const next = buildPath(url);

    if (next === buildPath(new URL(window.location.href))) {
      return;
    }

    window.history.pushState({}, '', next);
    window.scrollTo(0, 0);
    this.render();
  }

  private replace(to: string): void {
    window.history.replaceState({}, '', to);
    this.render();
  }

  private render(): void {
    this.dispose();

    const url = new URL(window.location.href);
    const path = normalizePath(url.pathname);
    const match = this.findRoute(path);

    if (match && isRedirectRoute(match.route)) {
      this.replace(match.route.redirect);
      return;
    }

    const viewRoute: ViewRoute | null = match ? (match.route as ViewRoute) : null;
    const guard = viewRoute?.guard ?? 'public';
    const user = getCurrentUser();

    if (guard === 'protected' && !user) {
      this.replace('/login');
      return;
    }

    if (guard === 'guest' && user) {
      this.replace('/tasks');
      return;
    }

    const context: RouteContext = {
      path,
      params: match?.params ?? {},
      query: url.searchParams,
      navigate: (to) => this.navigate(to),
    };

    const page: PageView = viewRoute ? viewRoute.render(context) : new NotFoundPage();
    const layout = viewRoute?.layout;
    const content = page.render();

    this.root.innerHTML = layout ? layout.render(content, context) : content;

    const pageCleanup = page.mount?.(this.root, context);
    const layoutCleanup = layout?.mount?.(this.root, context);

    this.cleanups = [pageCleanup, layoutCleanup].filter(
      (cleanup): cleanup is Cleanup => typeof cleanup === 'function',
    );

    const title = viewRoute?.title ?? this.notFoundTitle;
    document.title = `${title} · ${this.appName}`;

    if (this.hasRendered) {
      this.root
        .querySelector<HTMLElement>('[data-page-title]')
        ?.focus({ preventScroll: true });
    }

    this.hasRendered = true;
  }

  private findRoute(path: string): RouteMatch | null {
    for (const route of this.routes) {
      const params = matchPath(route.path, path);

      if (params) {
        return { route, params };
      }
    }

    return null;
  }

  private dispose(): void {
    this.cleanups.forEach((cleanup) => cleanup());
    this.cleanups = [];
  }
}
