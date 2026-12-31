import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Field from '../ui/Field.jsx';

/** Shared by the sign-in and registration pages. */
export default function AuthForm({ fields, submitLabel, onSubmit }) {
  const { user } = useAuth();
  const { state } = useLocation();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={state?.from ?? (user.role === 'admin' ? '/admin' : '/account')} replace />;

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    fields.forEach(({ name, check }) => {
      const message = check(values[name]);
      if (message) found[name] = message;
    });
    setErrors(found);
    setProblem('');
    const [first] = Object.keys(found);
    if (first) {
      event.target.elements[first].focus();
      return;
    }
    setBusy(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setProblem(error.message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      {fields.map((field) => (
        <Field key={field.name} name={field.name} label={field.label} type={field.type} autoComplete={field.autoComplete} hint={field.hint} value={values[field.name]} error={errors[field.name]} onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))} />
      ))}
      {problem && <p className="field__error" role="alert">{problem}</p>}
      <button type="submit" className="button" disabled={busy}>{busy ? 'One moment…' : submitLabel}</button>
    </form>
  );
}
