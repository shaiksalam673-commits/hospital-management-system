import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Calendar,
  CreditCard,
  Pill,
  FlaskConical,
  FileBarChart2,
  Settings,
  LogOut,
  Stethoscope,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { user, logout } = useAuthStore();

  const getMenuItems = () => {
    const role = user?.role;
    const baseItems = [
      { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { path: '/patients', label: 'Patients', icon: <Users className="w-5 h-5" /> },
      { path: '/doctors', label: 'Doctors', icon: <UserCheck className="w-5 h-5" /> },
      { path: '/appointments', label: 'Appointments', icon: <Calendar className="w-5 h-5" /> },
    ];

    if (role === 'ADMIN' || role === 'RECEPTIONIST') {
      baseItems.push({ path: '/billing', label: 'Billing', icon: <CreditCard className="w-5 h-5" /> });
    }

    baseItems.push(
      { path: '/pharmacy', label: 'Pharmacy', icon: <Pill className="w-5 h-5" /> },
      { path: '/laboratory', label: 'Laboratory', icon: <FlaskConical className="w-5 h-5" /> }
    );

    if (role === 'ADMIN') {
      baseItems.push({ path: '/reports', label: 'Reports & Analytics', icon: <FileBarChart2 className="w-5 h-5" /> });
    }

    baseItems.push({ path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> });

    return baseItems;
  };

  const menuItems = getMenuItems();

  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col justify-between ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div>
        {/* Hospital Branding Logo */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-md">
            <Stethoscope className="w-5 h-5" />
          </div>
          {isOpen && (
            <span className="font-bold text-lg text-slate-800 dark:text-slate-100 tracking-tight">
              MediSwift
            </span>
          )}
        </div>

        {/* Sidebar Nav Links */}
        <nav className="p-4 flex flex-col gap-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-foreground'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                }`
              }
            >
              <div className="flex-shrink-0">{item.icon}</div>
              {isOpen && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Profile Card & Logout */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        {isOpen && (
          <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-xl mb-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 dark:bg-primary/30 flex items-center justify-center font-bold text-primary dark:text-sky-300">
              {user?.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                {user?.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate capitalize font-medium">
                {user?.role.toLowerCase()}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 dark:text-rose-400 transition-all duration-250 ${
            !isOpen && 'justify-center'
          }`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {isOpen && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
