import { CheckCircle2, AlertCircle, X } from 'lucide-react';

/**
 * Displays temporary toast messages (e.g., habit completed, saved, or errors).
 */
const Toast = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="toast-container">
      <div
        className="toast"
        style={{
          borderColor: isError ? 'var(--danger)' : 'var(--success)',
        }}
      >
        {isError ? (
          <AlertCircle size={18} color="var(--danger)" />
        ) : (
          <CheckCircle2 size={18} color="var(--success)" />
        )}
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            display: 'flex',
            marginLeft: '0.35rem',
          }}
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default Toast;
