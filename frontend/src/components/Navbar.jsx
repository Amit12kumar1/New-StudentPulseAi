import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Workflow', href: '#workflow' },
    { label: 'Capabilities', href: '#capabilities' },
    { label: 'Architecture', href: '#architecture' },
    { label: 'Demo', href: '#readiness-preview' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#F5F4F0]/95 backdrop-blur-sm border-b border-[#D8D5CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-14">
          {/* Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="inline-flex items-center justify-center w-6 h-6 bg-[#1D2629] text-[#FCFBF8] font-mono text-[11px] font-semibold rounded-[3px] group-hover:bg-[#C4663E]">
              SP
            </span>
            <span className="font-display font-bold text-[15px] tracking-[-0.02em] text-[#1D2629]">
              StudentPulse <span className="font-mono text-[12px] font-medium text-[#C4663E]">AI</span>
            </span>
          </Link>

          {/* Minimal Nav */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-[#5A656A] hover:text-[#1D2629] border-b border-transparent hover:border-[#C4663E] py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Single Primary Action */}
          <div className="hidden sm:flex items-center gap-3">
            <ThemeToggle />
            {!user && (
              <Link
                to="/login"
                className="text-[13px] font-medium text-[#5A656A] hover:text-[#1D2629]"
              >
                Sign in
              </Link>
            )}
            <Link
              to={user ? '/dashboard' : '/login'}
              className="btn-primary !py-1.5 !px-3.5 !text-[12px] font-mono"
            >
              <span>Open Readiness View</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Toggle */}
          <div className="sm:hidden flex items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-1.5 border border-[#D8D5CC] rounded-[3px] bg-[#FCFBF8] text-[#1D2629]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="sm:hidden py-3 border-t border-[#D8D5CC] space-y-2">
            <div className="flex flex-col space-y-1">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-2 py-1.5 text-sm font-medium text-[#5A656A] hover:text-[#1D2629] hover:bg-[#EAE7DF] rounded-[3px]"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <Link
              to={user ? '/dashboard' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="btn-primary w-full !py-2 !text-xs font-mono"
            >
              <span>Open Readiness View</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
