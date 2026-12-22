import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  CheckCircle2,
  FileCheck2,
  GitCompare,
  Milestone,
  FolderGit2,
  MessageSquareText,
  BookOpen,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navigationGroups = [
  {
    label: 'Overview',
    items: [
      { name: 'Readiness View', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Profile', path: '/profile', icon: UserCheck },
    ]
  },
  {
    label: 'Evidence',
    items: [
      { name: 'Skills Ledger', path: '/skills', icon: CheckCircle2 },
      { name: 'Assessments', path: '/assessments', icon: FileCheck2, badge: 'MCQ' },
    ]
  },
  {
    label: 'Insight & Plan',
    items: [
      { name: 'Skill-Gap Analysis', path: '/analysis', icon: GitCompare, badge: 'AI' },
      { name: 'Action Roadmap', path: '/roadmap', icon: Milestone },
    ]
  },
  {
    label: 'Practice',
    items: [
      { name: 'Project Blueprints', path: '/projects', icon: FolderGit2 },
      { name: 'Interview Drills', path: '/interview', icon: MessageSquareText },
      { name: 'Resource Index', path: '/resources', icon: BookOpen },
    ]
  }
];

const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-[#1D2629]/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[248px] bg-[#FCFBF8] border-r border-[#D8D5CC] flex flex-col justify-between transition-transform duration-150 ease-out md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Wordmark */}
          <div className="h-14 flex items-center justify-between px-4 border-b border-[#D8D5CC] flex-shrink-0">
            <Link to="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
              <span className="inline-flex items-center justify-center w-6 h-6 bg-[#1D2629] text-[#FCFBF8] font-mono text-[11px] font-semibold rounded-[3px]">
                SP
              </span>
              <span className="font-display font-bold text-[15px] tracking-[-0.02em] text-[#1D2629]">
                StudentPulse <span className="font-mono text-[11px] font-medium text-[#C4663E]">AI</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden p-1 text-[#5A656A] hover:text-[#1D2629]"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Pipeline Motto */}
          <div className="px-4 py-2.5 border-b border-[#E6E3DB] bg-[#F5F4F0] flex-shrink-0">
            <p className="text-[11px] font-medium text-[#5A656A]">
              Evidence → Insight → Action
            </p>
          </div>

          {/* Grouped Navigation */}
          <nav className="px-2.5 py-3 space-y-4 overflow-y-auto flex-1" aria-label="Workspace navigation">
            {navigationGroups.map((group) => (
              <div key={group.label}>
                <p className="px-2.5 mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7C878B]">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onCloseMobile}
                        className={({ isActive }) =>
                          `relative flex items-center justify-between px-3 py-2.5 rounded-md text-[14.5px] border ${
                            isActive
                              ? 'bg-[#F5F4F0] text-[#1D2629] font-semibold border-[#D8D5CC]'
                              : 'text-[#5A656A] hover:text-[#1D2629] hover:bg-[#F5F4F0]/70 border-transparent font-medium'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-[#C4663E]" />
                            )}
                            <span className="flex items-center gap-2.5 pl-0.5">
                              <Icon className={`w-4 h-4 ${isActive ? 'text-[#C4663E]' : 'text-[#7C878B]'}`} strokeWidth={1.75} />
                              <span>{item.name}</span>
                            </span>
                            {item.badge && (
                              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-[2px] border border-[#D8D5CC] bg-[#FCFBF8] text-[#5A656A]">
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-[#D8D5CC] bg-[#F5F4F0] flex-shrink-0">
          <div className="flex items-center justify-between gap-2">
            <Link to="/profile" onClick={onCloseMobile} className="flex items-center gap-2.5 min-w-0 flex-1 group">
              <div className="w-8 h-8 rounded-[3px] bg-[#1D2629] text-[#FCFBF8] flex items-center justify-center font-mono text-xs font-semibold flex-shrink-0">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-[#1D2629] truncate group-hover:text-[#C4663E]">
                  {user?.name || 'User'}
                </p>
                <p className="text-[11px] text-[#5A656A] truncate">
                  {user?.user_type === 'working_professional' ? 'Working Professional' : 'Student'}
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="p-1.5 text-[#5A656A] hover:text-[#C4663E] border border-transparent hover:border-[#D8D5CC] hover:bg-[#FCFBF8] rounded-[3px]"
              aria-label="Log out"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
