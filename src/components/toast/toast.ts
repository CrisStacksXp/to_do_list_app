import './toast.css';

export type ToastTone = 'success' | 'info' | 'danger';

const TOAST_ICONS: Readonly<Record<ToastTone, string>> = {
  success: 'ph-check-circle',
  info: 'ph-info',
  danger: 'ph-warning-circle',
};

const TOAST_DURATION_MS = 3200;
const LEAVE_DURATION_MS = 220;

/**
 * Exibe uma notificação no canto da tela. A região `#toasts` é um
 * `aria-live` definido no index.html, portanto leitores de tela anunciam
 * a mensagem sem precisar mover o foco.
 */
export function showToast(message: string, tone: ToastTone = 'info'): void {
  const region = document.querySelector<HTMLElement>('#toasts');

  if (!region) return;

  const toast = document.createElement('div');
  const icon = document.createElement('i');
  const text = document.createElement('span');

  toast.className = `toast toast--${tone}`;

  icon.className = `ph ${TOAST_ICONS[tone]} toast__icon`;
  icon.setAttribute('aria-hidden', 'true');

  text.className = 'toast__message';
  text.textContent = message;

  toast.append(icon, text);
  region.append(toast);

  window.setTimeout(() => {
    toast.classList.add('toast--leaving');
    window.setTimeout(() => toast.remove(), LEAVE_DURATION_MS);
  }, TOAST_DURATION_MS);
}
