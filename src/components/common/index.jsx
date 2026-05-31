import { useState } from 'react';
import { Loader2, X, AlertTriangle, Star } from 'lucide-react';
import './Common.css';

// Button
export function Btn({ children, variant = 'primary', size = 'md', loading, disabled, onClick, type = 'button', className = '', icon }) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? <Loader2 size={14} className="spin" /> : icon}
      {children}
    </button>
  );
}

// Badge
export function Badge({ children, variant = 'default' }) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  const map = {
    PENDING: 'warning', SUBMITTED: 'info', ACCEPTED: 'success', APPROVED: 'success',
    REJECTED: 'danger', CANCELLED: 'danger', COMPLETED: 'success', CONFIRMED: 'purple',
    ACTIVE: 'success', SUSPENDED: 'danger', HIDDEN: 'danger', VISIBLE: 'success',
    PAID: 'success', FAILED: 'danger', REFUNDED: 'warning',
  };
  return <Badge variant={map[status] || 'default'}>{status}</Badge>;
}

// Card
export function Card({ children, className = '', onClick }) {
  return <div className={`card ${className}`} onClick={onClick}>{children}</div>;
}

// Modal
export function Modal({ open, onClose, title, children, width = 500 }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box animate-scale" style={{ maxWidth: width }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// Confirm Dialog
export function Confirm({ open, onClose, onConfirm, title, message, loading, danger }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={400}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <AlertTriangle size={20} color="var(--warning)" style={{ flexShrink: 0, marginTop: 2 }} />
        <p style={{ color: 'var(--text-secondary)' }}>{message}</p>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>Confirm</Btn>
      </div>
    </Modal>
  );
}

// Form Field
export function Field({ label, error, children, required }) {
  return (
    <div className="field">
      {label && <label className="field-label">{label}{required && <span className="required">*</span>}</label>}
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

// Spinner
export function Spinner({ size = 24 }) {
  return <Loader2 size={size} className="spin" color="var(--accent)" />;
}

// PageLoader
export function PageLoader() {
  return (
    <div className="page-loader">
      <Spinner size={32} />
    </div>
  );
}

// Empty State
export function Empty({ icon, title, message, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-icon">{icon}</div>}
      <h4>{title}</h4>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

// Star Rating
export function StarRating({ value, onChange, size = 20 }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          size={size}
          fill={(hover || value) >= n ? 'var(--warning)' : 'none'}
          color={(hover || value) >= n ? 'var(--warning)' : 'var(--border-light)'}
          style={{ cursor: onChange ? 'pointer' : 'default', transition: 'all 0.1s' }}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
          onClick={() => onChange && onChange(n)}
        />
      ))}
    </div>
  );
}

// Table
export function Table({ columns, data, loading, empty }) {
  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}><Spinner /></div>;
  if (!data?.length) return empty || <Empty title="No data found" />;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>{columns.map(c => <th key={c.key}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || i}>
              {columns.map(c => (
                <td key={c.key}>{c.render ? c.render(row) : row[c.key] ?? '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Tabs
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map(t => (
        <button key={t.value} className={`tab ${active === t.value ? 'tab-active' : ''}`} onClick={() => onChange(t.value)}>
          {t.icon && t.icon}{t.label}
          {t.count !== undefined && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

// Select
export function Select({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

// Stats Card
export function StatCard({ label, value, icon, color = 'var(--accent)', change }) {
  return (
    <Card className="stat-card">
      <div className="stat-top">
        <div className="stat-icon" style={{ background: `${color}20`, color }}>{icon}</div>
        {change !== undefined && (
          <span style={{ fontSize: 12, color: change >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </Card>
  );
}
