import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { Spinner } from '../../../shared/components/Loader.jsx';
import { EyeIcon, EyeOffIcon } from '../../../shared/components/Icons.jsx';
import '../styles/auth.css';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await login(form);
      showToast(`Welcome back, ${user.username}!`, 'success');
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page-shell">
      <div className="auth-stack">
        <div className="auth-card">
          <div className="auth-card__header">
            <Link to="/" className="wordmark auth-wordmark">
              SocialPost
            </Link>
            <h1>Login</h1>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-input-wrap">
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email"
                autoComplete="email"
                aria-label="Email"
                required
              />
            </div>

            <div className="auth-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                autoComplete="current-password"
                aria-label="Password"
                required
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full"
              disabled={submitting}
            >
              {submitting ? <Spinner size="sm" /> : 'Log In'}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <p className="auth-inline-link">
            <Link to="/">Continue browsing feed</Link>
          </p>
        </div>

        <div className="auth-switch-card">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </div>
      </div>
    </section>
  );
}
