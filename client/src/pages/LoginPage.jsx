import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import toast from 'react-hot-toast';
import './AuthPage.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginPage = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: '' }));
    if (serverError) setServerError('');
  };

  const validate = () => {
    const errs = {};
    const trimmedEmail = form.email.trim();

    if (!trimmedEmail) {
      errs.email = 'Email is required';
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address';
    }

    if (!form.password) {
      errs.password = 'Password is required';
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstErrorMsg = errs.email || errs.password;
      setServerError(firstErrorMsg);
      toast.error(firstErrorMsg);
      if (errs.email) emailRef.current?.focus();
      else if (errs.password) passwordRef.current?.focus();
      return;
    }

    const result = await login(form.email.trim().toLowerCase(), form.password);
    if (result.success) {
      toast.success('Welcome back! ⚽');
      navigate('/matches');
    } else {
      setServerError(result.message);
      toast.error(result.message);
    }
  };

  return (
    <div className="auth-page page-container">
      <div className="auth-bg">
        <div className="auth-blob auth-blob-1" />
        <div className="auth-blob auth-blob-2" />
      </div>

      <div className="auth-card glass-card animate-fade-up">
        <div className="auth-header">
          <Link to="/" className="auth-logo">⚽ KickConnect</Link>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to find your next match</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div className="auth-error-banner" role="alert" aria-live="assertive">
              <AlertCircle size={18} className="auth-error-icon" aria-hidden="true" />
              <span className="auth-error-text">{serverError}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input
              ref={emailRef}
              id="login-email"
              className={`form-input${errors.email ? ' input-error' : ''}`}
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="your@email.com"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="next"
              required
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
            />
            {errors.email && (
              <span id="login-email-error" className="field-error">{errors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <PasswordInput
              inputRef={passwordRef}
              id="login-password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              autoComplete="current-password"
              enterKeyHint="done"
              error={errors.password}
              errorId="login-password-error"
              required
              toggleLabel="password"
            />
            {errors.password && (
              <span id="login-password-error" className="field-error">{errors.password}</span>
            )}
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary btn-lg auth-submit"
            disabled={loading}
          >
            {loading ? <><span className="spinner spinner-sm" /> Signing in...</> : '⚽ Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          New to KickConnect?{' '}
          <Link to="/register" className="auth-link">Create Account</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
