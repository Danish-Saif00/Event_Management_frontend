import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Btn, Field } from '../../components/common';
import { Calendar, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import './Auth.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form);
      toast.success('Welcome back!');
      if (user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (user.role === 'VENDOR') navigate('/vendor/dashboard');
      else navigate('/client/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card animate-scale">
        <div className="auth-logo">
          <div className="auth-logo-icon"><Calendar size={22} /></div>
          <span>EventPlan</span>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in to continue to your portal</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <Field label="Email">
            <input type="email" placeholder="you@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </Field>
          <Field label="Password">
            <div style={{ position: 'relative' }}>
              <input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} required
                style={{ paddingRight: 40 }} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="pw-toggle">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </Field>
          <Btn type="submit" loading={loading} size="lg" className="auth-submit">Sign In</Btn>
        </form>

        <p className="auth-switch">Don't have an account? <Link to="/register">Register</Link></p>

        <div className="auth-hint">
          <p>Demo: <code>admin@example.com</code> / <code>AdminPassword123</code></p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CLIENT', phone: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.phone) delete payload.phone;
      const user = await register(payload);
      toast.success('Account created!');
      if (user.role === 'VENDOR') navigate('/vendor/dashboard');
      else navigate('/client/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card animate-scale">
        <div className="auth-logo">
          <div className="auth-logo-icon"><Calendar size={22} /></div>
          <span>EventPlan</span>
        </div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-sub">Join the smart event planning platform</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <Field label="Full Name">
            <input placeholder="Your full name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Email">
            <input type="email" placeholder="you@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </Field>
          <Field label="Phone (optional)">
            <input placeholder="+923001234567" value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label="Password">
            <div style={{ position: 'relative' }}>
              <input type={showPw ? 'text' : 'password'} placeholder="Min 8 characters" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} required
                style={{ paddingRight: 40 }} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="pw-toggle">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </Field>
          <Field label="I am a">
            <div className="role-select">
              {['CLIENT', 'VENDOR'].map(r => (
                <button key={r} type="button"
                  className={`role-opt ${form.role === r ? 'role-opt-active' : ''}`}
                  onClick={() => setForm({ ...form, role: r })}>
                  {r === 'CLIENT' ? '🎉 Client' : '🏢 Vendor'}
                </button>
              ))}
            </div>
          </Field>
          <Btn type="submit" loading={loading} size="lg" className="auth-submit">Create Account</Btn>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
