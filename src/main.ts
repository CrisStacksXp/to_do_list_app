import './styles/base.css';

import { APP_CONFIG } from './app.config';
import { Router } from './router/router';
import { routes } from './router/routes';

const root = document.querySelector<HTMLDivElement>('#app');

if (!root) {
  throw new Error('Elemento #app não encontrado.');
}

const router = new Router({
  root,
  routes,
  appName: APP_CONFIG.name,
});

router.start();
