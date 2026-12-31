import { Link, useLocation } from 'react-router-dom';
import { DEMO_ACCOUNTS } from '../api/auth.js';
import AuthForm from '../components/account/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', check: (v) => (v.trim() ? '' : 'Enter your email.') },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password', check: (v) => (v ? '' : 'Enter your password.') },
];

export default function SignIn() {
  const { signIn } = useAuth();
  const { state } = useLocation();
  return (
    <div className="page page--narrow">
      <h1>Sign in</h1>
      <AuthForm fields={FIELDS} submitLabel="Sign in" onSubmit={signIn} />
      <p>New here? <Link to="/register" state={state}>Create an account</Link></p>
      <section className="note">
        <h2>Just looking around?</h2>
        <p>Use a demo account, or say “sign in as demo customer” or “sign in as admin”.</p>
        <div className="row">
          <button type="button" className="button button--quiet" onClick={() => signIn(DEMO_ACCOUNTS.customer)}>Use demo customer</button>
          <button type="button" className="button button--quiet" onClick={() => signIn(DEMO_ACCOUNTS.admin)}>Use demo admin</button>
        </div>
      </section>
    </div>
  );
}
