import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Calendar, ShoppingBag, MessageSquare, CreditCard, Star,
  Building2, Briefcase, Users, BarChart2, Settings, LogOut, ChevronRight,
  Sparkles, Shield, Package
} from 'lucide-react';
import './Layout.css';

const clientLinks = [
  { to: '/client/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
  { to: '/client/events', icon: <Calendar size={16} />, label: 'My Events' },
  { to: '/client/bookings', icon: <ShoppingBag size={16} />, label: 'Bookings' },
  { to: '/client/browse', icon: <Package size={16} />, label: 'Browse Services' },
  { to: '/client/payments', icon: <CreditCard size={16} />, label: 'Payments' },
  { to: '/client/reviews', icon: <Star size={16} />, label: 'My Reviews' },
];

const vendorLinks = [
  { to: '/vendor/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
  { to: '/vendor/profile', icon: <Building2 size={16} />, label: 'My Profile' },
  { to: '/vendor/services', icon: <Briefcase size={16} />, label: 'Services' },
  { to: '/vendor/bookings', icon: <ShoppingBag size={16} />, label: 'Bookings' },
  { to: '/vendor/payments', icon: <CreditCard size={16} />, label: 'Earnings' },
  { to: '/vendor/reviews', icon: <Star size={16} />, label: 'Reviews' },
];

const adminLinks = [
  { to: '/admin/dashboard', icon: <BarChart2 size={16} />, label: 'Analytics' },
  { to: '/admin/catalog', icon: <Package size={16} />, label: 'Catalog' },
  { to: '/admin/vendors', icon: <Building2 size={16} />, label: 'Vendors' },
  { to: '/admin/bookings', icon: <Calendar size={16} />, label: 'Bookings' },
  { to: '/admin/payments', icon: <CreditCard size={16} />, label: 'Payments' },
  { to: '/admin/reviews', icon: <Star size={16} />, label: 'Reviews' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = user?.role === 'CLIENT' ? clientLinks
    : user?.role === 'VENDOR' ? vendorLinks
    : adminLinks;

  const roleIcon = user?.role === 'ADMIN' ? <Shield size={12} />
    : user?.role === 'VENDOR' ? <Sparkles size={12} />
    : null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Calendar size={18} />
          </div>
          <div>
            <div className="logo-text">EventPlan</div>
            <div className="logo-sub">Smart Planning</div>
          </div>
        </div>

        <div className="sidebar-role">
          <div className="role-badge">
            {roleIcon}
            {user?.role || 'USER'}
          </div>
          <div className="role-name">{user?.name}</div>
        </div>

        <nav className="sidebar-nav">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              {link.icon}
              <span>{link.label}</span>
              <ChevronRight size={12} className="nav-arrow" />
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-link logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="content-inner animate-fade">
          {children}
        </div>
      </main>
    </div>
  );
}
