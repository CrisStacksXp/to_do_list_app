export type Cleanup = () => void;

/**
 * Informações da rota atual entregues a páginas e layouts.
 */
export interface RouteContext {
  /** Caminho normalizado, sem barra final. Ex.: `/tasks`. */
  path: string;
  /** Parâmetros de rotas dinâmicas (`/tarefas/:id`). */
  params: Readonly<Record<string, string>>;
  query: URLSearchParams;
  navigate: (to: string) => void;
}

/**
 * Contrato de uma página. O roteador cria uma instância a cada navegação,
 * renderiza o HTML e delega os eventos no `mount`.
 */
export interface PageView {
  render(): string;
  mount?(root: HTMLElement, context: RouteContext): Cleanup | void;
}

/**
 * Contrato de um layout que envolve o conteúdo de uma página.
 */
export interface LayoutView {
  render(content: string, context: RouteContext): string;
  mount?(root: HTMLElement, context: RouteContext): Cleanup | void;
}

export type RouteGuard = 'public' | 'guest' | 'protected';

interface RouteBase {
  path: string;
  title?: string;
  layout?: LayoutView;
  /**
   * Controle de acesso declarativo:
   * - `protected`: exige usuário autenticado.
   * - `guest`: apenas para quem não está autenticado.
   * - `public`: acessível por qualquer pessoa.
   */
  guard?: RouteGuard;
}

export interface ViewRoute extends RouteBase {
  render(context: RouteContext): PageView;
}

export interface RedirectRoute extends RouteBase {
  redirect: string;
}

export type RouteDefinition = ViewRoute | RedirectRoute;

export function isRedirectRoute(route: RouteDefinition): route is RedirectRoute {
  return 'redirect' in route;
}
