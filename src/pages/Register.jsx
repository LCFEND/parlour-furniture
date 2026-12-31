import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../components/account/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FIELDS = [
  { name: 'name', label: 'Full name', autoComplete: 'name', check: (v) => (v.trim() ? '' : 'Enter your name.') },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', check: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Enter an email like name@example.com.') },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'At least 8 characters. This is a demo, so do not reuse a real password.', check: (v) => (v.length >= 8 ? '' : 'Use at least 8 characters.') },
];

export default function Register() {
  const { register } = useAuth();
  const { state } = useLocation();
  return (
    <div className="page page--narrow">
      <h1>Create an account</h1>
      <AuthForm fields={FIELDS} submitLabel="Create account" onSubmit={register} />
      <p>Already have one? <Link to="/sign-in" state={state}>Sign in</Link></p>
    </div>
  );
}
