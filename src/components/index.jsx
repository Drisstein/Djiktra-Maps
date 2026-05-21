import React from 'react';

/**
 * Modern Card Component
 * Props: children, elevated, interactive, className
 */
export const Card = ({ children, elevated = false, interactive = false, className = '' }) => {
  const classes = `card ${elevated ? 'elevated' : ''} ${interactive ? 'interactive' : ''} ${className}`;
  return <div className={classes}>{children}</div>;
};

/**
 * Modern Button Component
 * Props: children, variant, size, disabled, fullWidth, icon, onClick, className
 */
export const Button = ({
  children,
  variant = 'primary', // primary, secondary, ghost
  size = 'md', // sm, md, lg
  disabled = false,
  fullWidth = false,
  icon: Icon,
  onClick,
  type = 'button',
  className = '',
}) => {
  const sizeClass = {
    sm: 'btn-sm',
    md: 'btn',
    lg: 'btn-lg',
  }[size];

  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
  }[variant];

  const classes = `${variantClass} ${sizeClass} ${fullWidth ? 'btn-block' : ''} ${className}`;

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
    >
      {Icon && <Icon size={20} />}
      {children}
    </button>
  );
};

/**
 * Modern Input Component
 * Props: label, value, onChange, placeholder, disabled, type, icon, error, className
 */
export const Input = ({
  label,
  value,
  onChange,
  placeholder,
  disabled = false,
  type = 'text',
  icon: Icon,
  error,
  className = '',
}) => {
  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {Icon && (
          <div style={{
            position: 'absolute',
            left: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            pointerEvents: 'none',
            color: 'var(--color-text-tertiary)'
          }}>
            <Icon size={20} />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`input ${Icon ? 'pl-10' : ''} ${error ? 'border-red-500' : ''} ${className}`}
          style={Icon ? { paddingLeft: '2.5rem' } : {}}
        />
      </div>
      {error && <p style={{ marginTop: '0.5rem', color: 'var(--color-danger)', fontSize: '0.875rem' }}>{error}</p>}
    </div>
  );
};

/**
 * Modern Select Component
 * Props: label, value, onChange, options, disabled, error, className
 */
export const Select = ({
  label,
  value,
  onChange,
  options,
  disabled = false,
  error,
  placeholder = 'Choisir une option',
  className = '',
}) => {
  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`select ${error ? 'border-red-500' : ''} ${className}`}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && <p style={{ marginTop: '0.5rem', color: 'var(--color-danger)', fontSize: '0.875rem' }}>{error}</p>}
    </div>
  );
};

/**
 * Modern Badge Component
 * Props: children, variant, className
 */
export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variantClass = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
    primary: 'badge-primary',
  }[variant];

  return <span className={`badge ${variantClass} ${className}`}>{children}</span>;
};

/**
 * Modern Alert Component
 * Props: children, variant, icon, className, onClose
 */
export const Alert = ({ children, variant = 'info', icon: Icon, className = '', onClose }) => {
  const variantClass = {
    success: 'alert-success',
    warning: 'alert-warning',
    danger: 'alert-danger',
    info: 'alert-info',
  }[variant];

  return (
    <div className={`alert ${variantClass} ${className}`}>
      {Icon && <Icon size={20} style={{ flexShrink: 0, marginTop: '2px' }} />}
      <div style={{ flex: 1 }}>{children}</div>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1.5rem',
            color: 'inherit',
            opacity: 0.7,
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};

/**
 * Modern Loading Spinner
 * Props: size, className
 */
export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizeMap = {
    sm: '2rem',
    md: '4rem',
    lg: '6rem',
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} className={className}>
      <div
        style={{
          width: sizeMap[size],
          height: sizeMap[size],
          border: '3px solid var(--color-border)',
          borderTop: '3px solid var(--color-info)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      >
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
};

/**
 * Modern Stats Card
 * Props: label, value, icon, trend, variant
 */
export const StatsCard = ({ label, value, icon: Icon, trend, variant = 'default' }) => {
  return (
    <Card elevated>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
            {label}
          </p>
          <div style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
            {value}
          </div>
          {trend && (
            <p style={{ fontSize: '0.75rem', color: trend.positive ? 'var(--color-success)' : 'var(--color-danger)', marginTop: '0.5rem' }}>
              {trend.positive ? '↑' : '↓'} {trend.value}
            </p>
          )}
        </div>
        {Icon && (
          <div style={{ width: '3rem', height: '3rem', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-info-lighter)' }}>
            <Icon size={24} color="var(--color-info)" />
          </div>
        )}
      </div>
    </Card>
  );
};

/**
 * Modern Divider
 * Props: text, className
 */
export const Divider = ({ text, className = '' }) => {
  if (text) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0', ...{ className } }}>
        <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
        <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{text}</span>
        <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
      </div>
    );
  }

  return <div className={`divider ${className}`} />;
};

/**
 * Modern Section Header
 * Props: title, subtitle, action, className
 */
export const SectionHeader = ({ title, subtitle, action, className = '' }) => {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem' }} className={className}>
      <div>
        <h2 style={{ marginBottom: subtitle ? '0.5rem' : '0' }}>{title}</h2>
        {subtitle && <p style={{ color: 'var(--color-text-secondary)' }}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};
