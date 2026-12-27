import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { Spinner } from '../../../shared/components/Loader.jsx';
import { CheckIcon, EyeIcon, EyeOffIcon } from '../../../shared/components/Icons.jsx';
import '../styles/auth.css';

export default function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const hasMinLength = form.password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(form.password);
  const hasNumber = /\d/.test(form.password);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!hasMinLength || !hasLetter || !hasNumber) {
      setError('Password must be at least 8 characters and include a letter and a number.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await signup(form);
      showToast(`Account created! Welcome, ${user.username}.`, 'success');
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account.'));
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
            <h1>Sign Up</h1>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-input-wrap">
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Username"
                autoComplete="username"
                aria-label="Username"
                minLength={3}
                maxLength={25}
                required
              />
            </div>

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
                autoComplete="new-password"
                aria-label="Password"
                minLength={8}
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

            <div className="password-checklist" aria-live="polite">
              <div className="password-checklist__title">Password validation:</div>
              <ul>
                <li className={hasMinLength ? 'is-valid' : ''}>
                  <CheckIcon size={14} /> At least 8 characters
                </li>
                <li className={hasLetter ? 'is-valid' : ''}>
                  <CheckIcon size={14} /> Includes a letter (A–Z)
                </li>
                <li className={hasNumber ? 'is-valid' : ''}>
                  <CheckIcon size={14} /> Includes a number (0–9)
                </li>
              </ul>
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full"
              disabled={submitting}
            >
              {submitting ? <Spinner size="sm" /> : 'Create Account'}
            </button>
          </form>
        </div>

        <div className="auth-switch-card">
          Have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </section>
  );
}
