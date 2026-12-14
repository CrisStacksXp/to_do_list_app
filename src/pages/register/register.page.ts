import { AuthFormComponent } from '../../components/auth-form/auth-form';
import type { Cleanup, PageView } from '../../router/router.types';
import { getApiErrorMessage } from '../../services/api';
import { AuthService } from '../../services/auth.services';

export class RegisterPage implements PageView {
  private readonly form: AuthFormComponent;
  private readonly navigate: (to: string) => void;

  constructor(navigate: (to: string) => void) {
    this.navigate = navigate;
    this.form = new AuthFormComponent({
      formId: 'register-form',
      eyebrow: 'Comece agora',
      title: 'Criar a sua conta',
      description: 'Leva menos de um minuto para organizar o seu dia.',
      submitLabel: 'Criar conta',
      fields: [
        {
          id: 'register-name',
          name: 'name',
          label: 'Nome',
          type: 'text',
          placeholder: 'Como devemos chamar você?',
          iconClass: 'ph ph-identification-card',
          autocomplete: 'name',
          required: true,
          maxLength: 60,
        },
        {
          id: 'register-email',
          name: 'email',
          label: 'E-mail',
          type: 'email',
          placeholder: 'voce@exemplo.com',
          iconClass: 'ph ph-envelope-simple',
          autocomplete: 'email',
          required: true,
        },
        {
          id: 'register-password',
          name: 'password',
          label: 'Senha',
          type: 'password',
          placeholder: 'Crie uma senha segura',
          iconClass: 'ph ph-lock-key',
          autocomplete: 'new-password',
          required: true,
          minLength: 6,
          hint: 'Use pelo menos 6 caracteres.',
        },
        {
          id: 'register-confirm-password',
          name: 'confirmPassword',
          label: 'Confirmar senha',
          type: 'password',
          placeholder: 'Repita a senha',
          iconClass: 'ph ph-lock-key',
          autocomplete: 'new-password',
          required: true,
          minLength: 6,
        },
      ],
      footer: {
        prompt: 'Já tem uma conta?',
        label: 'Entrar',
        href: '/login',
      },
    });
  }

  render(): string {
    return this.form.render();
  }

  mount(root: HTMLElement): Cleanup | void {
    return this.form.mount(root, async (values) => {
      const name = values.name ?? '';
      const email = values.email ?? '';
      const password = values.password ?? '';
      const confirmPassword = values.confirmPassword ?? '';

      if (password !== confirmPassword) {
        return 'As senhas não coincidem. Revise os dois campos.';
      }

      try {
        await AuthService.register(name, email, password);
        this.navigate('/tasks');
        return null;
      } catch (error) {
        return getApiErrorMessage(error, 'Não foi possível criar a conta. Tente novamente.');
      }
    });
  }
}