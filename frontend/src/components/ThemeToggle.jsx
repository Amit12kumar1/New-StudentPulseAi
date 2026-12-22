import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = ({ compact = false }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[3px] border border-[#D8D5CC] bg-[#FCFBF8] hover:border-[#1D2629]/60 text-[#1D2629] font-mono text-[11px] font-medium"
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 text-[#D97A50]" strokeWidth={1.85} />
      ) : (
        <Moon className="w-3.5 h-3.5 text-[#5A656A]" strokeWidth={1.85} />
      )}
      {!compact && <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
};

export default ThemeToggle;
