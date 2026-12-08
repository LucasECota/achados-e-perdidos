import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import { toFieldErrors } from '../utils/fieldErrors.js';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(form);
      navigate(location.state?.from?.pathname ?? '/', { replace: true });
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
      <h1 className="mb-4 text-2xl font-bold">Entrar</h1>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {location.state?.message && !error && <Alert type="success">{location.state.message}</Alert>}
        {error && !error.details && <Alert>{error.message}</Alert>}
        <FormField label="Email institucional" type="email" autoComplete="email" required placeholder="nome@aluno.ufop.edu.br" value={form.email} onChange={set('email')} error={fieldErrors.email} />
        <FormField label="Senha" type="password" autoComplete="current-password" required value={form.password} onChange={set('password')} error={fieldErrors.password} />
        <button disabled={submitting} className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700 disabled:opacity-60">
          {submitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p className="mt-4 text-sm">Ainda não tem conta? <Link to="/cadastro" className="text-ufop-600 underline">Cadastre-se</Link></p>
    </section>
  );
}
