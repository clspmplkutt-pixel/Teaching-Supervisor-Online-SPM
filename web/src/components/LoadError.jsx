import React from 'react';

/**
 * One pattern for "the data did not load": says what happened in plain Thai
 * and offers a retry. Use it instead of showing zeros, a blocking dialog or
 * a raw error string.
 */
const LoadError = ({ message, onRetry, retryLabel = 'ลองอีกครั้ง', className = '' }) => (
  <div className={`lmss-load-error no-print ${className}`.trim()} role="alert">
    <i className="fa-solid fa-circle-exclamation lmss-load-error__icon" aria-hidden="true"></i>
    <span className="lmss-load-error__text">{message}</span>
    {onRetry && (
      <button type="button" className="lmss-load-error__retry" onClick={onRetry}>
        <i className="fa-solid fa-rotate-right" aria-hidden="true"></i> {retryLabel}
      </button>
    )}
  </div>
);

export default LoadError;
