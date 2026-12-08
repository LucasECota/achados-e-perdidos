import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import { toFieldErrors } from '../utils/fieldErrors.js';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const { confirmPassword, ...data } = form;

    // Confirmação conferida aqui mesmo: a API recebe só a senha
    if (data.password !== confirmPassword) {
      setError({ details: [{ field: 'confirmPassword', message: 'As senhas não coincidem' }] });
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await register(data);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldErrors = toFieldErrors(error);
  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  return (
    <section className="mx-auto max-w-md rounded-lg border-t-4 border-ufop-600 bg-white p-4 shadow-sm sm:p-6">
      <h1 className="mb-4 text-2xl font-bold">Criar conta</h1>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {error && !error.details && <Alert>{error.message}</Alert>}
        <FormField label="Nome" autoComplete="name" required value={form.name} onChange={set('name')} error={fieldErrors.name} />
        <FormField label="Email institucional" type="email" autoComplete="email" required placeholder="nome@aluno.ufop.edu.br" value={form.email} onChange={set('email')} error={fieldErrors.email} />
        <FormField label="Senha" type="password" autoComplete="new-password" required hint="Mínimo de 6 caracteres" value={form.password} onChange={set('password')} error={fieldErrors.password} />
        <FormField label="Confirmar senha" type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={set('confirmPassword')} error={fieldErrors.confirmPassword} />
        <button disabled={submitting} className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700 disabled:opacity-60">
          {submitting ? 'Criando conta...' : 'Criar conta'}
        </button>
      </form>
      <p className="mt-4 text-sm">Já tem conta? <Link to="/login" className="text-ufop-600 underline">Entrar</Link></p>
    </section>
  );
}
