import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Activity, Heart, Stethoscope, Settings, LogOut } from 'lucide-react';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Calendar },
    { path: '/tasks', label: 'Tasks', icon: Activity },
    { path: '/health', label: 'Health', icon: Heart },
    { path: '/care-plan', label: 'Care Plan', icon: Stethoscope },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h1>MyAI AURA</h1>
          <p className="user-email">{user?.email}</p>
        </div>
        <ul className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <button className="logout-btn" onClick={logout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

