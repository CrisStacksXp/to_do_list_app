import { AuthFormComponent } from '../../components/auth-form/auth-form';
import type { Cleanup, PageView } from '../../router/router.types';

export class LoginPage implements PageView {
  private readonly form: AuthFormComponent;
  private readonly navigate: (to: string) => void;

  constructor(navigate: (to: string) => void) {
    this.navigate = navigate;
    this.form = new AuthFormComponent({
      formId: 'login-form',
      eyebrow: 'Bem-vindo de volta',
      title: 'Entrar na sua conta',
      description: 'Continue de onde parou e mantenha o seu dia em movimento.',
      submitLabel: 'Entrar',
      fields: [
        {
          id: 'login-identifier',
          name: 'identifier',
          label: 'E-mail ou usuário',
          type: 'text',
          placeholder: 'voce@exemplo.com',
          iconClass: 'ph ph-user',
          autocomplete: 'username',
          required: true,
        },
        {
          id: 'login-password',
          name: 'password',
          label: 'Senha',
          type: 'password',
          placeholder: 'Digite a sua senha',
          iconClass: 'ph ph-lock-key',
          autocomplete: 'current-password',
          required: true,
          minLength: 6,
        },
      ],
      footer: {
        prompt: 'Ainda não tem uma conta?',
        label: 'Criar conta',
        href: '/register',
      },
    });
  }

  render(): string {
    return this.form.render();
  }

  mount(root: HTMLElement): Cleanup | void {
    return this.form.mount(root, () => {
      this.navigate('/tasks');
      return null;
    });
  }
}
