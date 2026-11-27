import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Accessible password input with a show/hide visibility toggle button.
 */
const PasswordInput = ({
  id,
  name,
  value,
  onChange,
  placeholder = 'Your password',
  autoComplete = 'current-password',
  enterKeyHint = 'done',
  error = '',
  errorId,
  required = false,
  minLength,
  maxLength,
  inputRef,
  toggleLabel = 'password',
}) => {
  const [visible, setVisible] = useState(false);
  const warningId = useId();

  return (
    <div className="password-input-wrapper">
      <input
        ref={inputRef}
        id={id}
        className={`form-input${error ? ' input-error' : ''}`}
        type={visible ? 'text' : 'password'}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        enterKeyHint={enterKeyHint}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error && errorId ? errorId : undefined}
      />
      <button
        type="button"
        className="password-toggle-btn"
        onClick={() => setVisible((prev) => !prev)}
        aria-pressed={visible}
        aria-label={visible ? `Hide ${toggleLabel}` : `Show ${toggleLabel}`}
        aria-describedby={warningId}
      >
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
      <span id={warningId} className="visually-hidden">
        Warning: toggling this will display your password on the screen.
      </span>
    </div>
  );
};

export default PasswordInput;
