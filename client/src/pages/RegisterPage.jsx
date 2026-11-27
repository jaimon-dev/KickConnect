import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import toast from 'react-hot-toast';
import './AuthPage.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RegisterPage = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    position: 'Any', level: 'Beginner',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // Clear that field's error as soon as the user edits
    setErrors((errs) => ({ ...errs, [name]: '' }));
    if (serverError) setServerError('');
  };

  const validate = () => {
    const errs = {};

    if (!form.name.trim()) {
      errs.name = 'Full name is required';
    } else if (form.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters';
    } else if (form.name.trim().length > 50) {
      errs.name = 'Name must be 50 characters or fewer';
    }

    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!EMAIL_RE.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    if (!form.password) {
      errs.password = 'Password is required';
    } else if (form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    } else if (form.password.length > 100) {
      errs.password = 'Password is too long';
    }

    if (!form.confirmPassword) {
      errs.confirmPassword = 'Please confirm your password';
    } else if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstErrorMsg = errs.name || errs.email || errs.password || errs.confirmPassword;
      setServerError(firstErrorMsg);
      toast.error(firstErrorMsg);

      if (errs.name) nameRef.current?.focus();
      else if (errs.email) emailRef.current?.focus();
      else if (errs.password) passwordRef.current?.focus();
      else if (errs.confirmPassword) confirmPasswordRef.current?.focus();
      return;
    }

    const result = await register({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      position: form.position,
      level: form.level,
    });

    if (result.success) {
      toast.success('Welcome to KickConnect! 🎉');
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
          <h1 className="auth-title">Join the Game</h1>
          <p className="auth-subtitle">Create your player profile and start connecting</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div className="auth-error-banner" role="alert" aria-live="assertive">
              <AlertCircle size={18} className="auth-error-icon" aria-hidden="true" />
              <span className="auth-error-text">{serverError}</span>
            </div>
          )}

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <input
                ref={nameRef}
                id="reg-name"
                className={`form-input${errors.name ? ' input-error' : ''}`}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                autoComplete="name"
                enterKeyHint="next"
                required
                aria-invalid={errors.name ? 'true' : 'false'}
                aria-describedby={errors.name ? 'reg-name-error' : undefined}
              />
              {errors.name && (
                <span id="reg-name-error" className="field-error">{errors.name}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <input
                ref={emailRef}
                id="reg-email"
                className={`form-input${errors.email ? ' input-error' : ''}`}
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="john@example.com"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                required
                aria-invalid={errors.email ? 'true' : 'false'}
                aria-describedby={errors.email ? 'reg-email-error' : undefined}
              />
              {errors.email && (
                <span id="reg-email-error" className="field-error">{errors.email}</span>
              )}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <PasswordInput
                inputRef={passwordRef}
                id="reg-password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
                enterKeyHint="next"
                error={errors.password}
                errorId="reg-password-error"
                required
                minLength={6}
                maxLength={100}
                toggleLabel="password"
              />
              {errors.password && (
                <span id="reg-password-error" className="field-error">{errors.password}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm-password">Confirm Password</label>
              <PasswordInput
                inputRef={confirmPasswordRef}
                id="reg-confirm-password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat password"
                autoComplete="new-password"
                enterKeyHint="done"
                error={errors.confirmPassword}
                errorId="reg-confirm-password-error"
                required
                toggleLabel="confirm password"
              />
              {errors.confirmPassword && (
                <span id="reg-confirm-password-error" className="field-error">
                  {errors.confirmPassword}
                </span>
              )}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-position">Preferred Position</label>
              <select
                id="reg-position"
                className="form-select"
                name="position"
                value={form.position}
                onChange={handleChange}
              >
                {['Any', 'Goalkeeper', 'Defender', 'Midfielder', 'Forward'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-level">Skill Level</label>
              <select
                id="reg-level"
                className="form-select"
                name="level"
                value={form.level}
                onChange={handleChange}
              >
                {['Beginner', 'Intermediate', 'Advanced', 'Professional'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Level preview */}
          <div className="level-preview">
            <div className={`level-preview-badge badge badge-${form.level.toLowerCase()}`}>
              🎯 {form.level} Level
            </div>
          </div>

          <button
            id="reg-submit"
            type="submit"
            className="btn btn-primary btn-lg auth-submit"
            disabled={loading}
          >
            {loading ? <><span className="spinner spinner-sm" /> Creating Account...</> : '⚡ Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
