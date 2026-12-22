import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import { Menu, ArrowUpRight } from 'lucide-react';
import api from '../services/api';

const routeMeta = {
  '/dashboard': { code: 'VIEW_01', title: 'Readiness View', subtitle: 'Unified evidence, skill deltas & visual analytics' },
  '/profile': { code: 'VIEW_02', title: 'Capability Profile', subtitle: 'Student / professional context, projects & certifications' },
  '/skills': { code: 'VIEW_03', title: 'Skills Ledger', subtitle: 'Dual indicator: self-reported vs verified MCQ score' },
  '/assessments': { code: 'VIEW_04', title: 'Assessments', subtitle: 'Technical MCQs with per-question explanations' },
  '/analysis': { code: 'VIEW_05', title: 'Skill-Gap Analysis', subtitle: 'Weighted comparison against role benchmarks' },
  '/roadmap': { code: 'VIEW_06', title: 'Action Roadmap', subtitle: '4-phase dated milestones cited to gaps' },
  '/projects': { code: 'VIEW_07', title: 'Project Blueprints', subtitle: 'Capstones ranked by missing skill coverage' },
  '/interview': { code: 'VIEW_08', title: 'Interview Drills', subtitle: '60/40 concept-keyword rubric & model answers' },
  '/resources': { code: 'VIEW_09', title: 'Resource Index', subtitle: 'Curated official docs filtered to your gaps' },
};

const DashboardLayout = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [healthStatus, setHealthStatus] = useState({ ai_status: 'Checking...', status: 'ok' });
  const location = useLocation();

  useEffect(() => {
    api.get('/health')
      .then((res) => setHealthStatus(res.data))
      .catch(() => setHealthStatus({ ai_status: 'Rule fallback active', status: 'fallback' }));
  }, []);

  const meta = routeMeta[location.pathname] || {
    code: 'APP',
    title: 'StudentPulse AI',
    subtitle: 'Evidence -> Insight -> Action'
  };
  const isGemini = healthStatus.ai_status?.toLowerCase().includes('gemini');

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#1D2629] flex">
      <Sidebar isMobileOpen={isMobileOpen} onCloseMobile={() => setIsMobileOpen(false)} />

      <div className="flex-1 md:pl-[248px] flex flex-col min-h-screen min-w-0">
        {/* Clean Editorial Top Bar */}
        <header className="h-14 border-b border-[#D8D5CC] bg-[#F5F4F0]/95 backdrop-blur-sm sticky top-0 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-1.5 border border-[#D8D5CC] rounded-[3px] bg-[#FCFBF8] text-[#1D2629]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h1 className="font-display text-lg font-bold text-[#1D2629] truncate">
                {meta.title}
              </h1>
              <span className="hidden lg:inline text-[14px] text-[#5A656A] truncate">
                · {meta.subtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <span
              className="hidden xl:inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[#D8D5CC] bg-[#FCFBF8] text-[11px] font-medium text-[#5A656A]"
              title={healthStatus.ai_status}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isGemini ? 'bg-[#C4663E]' : 'bg-[#2F6F5E]'}`} />
              <span>{isGemini ? 'Gemini AI Connected' : 'Local Engine Ready'}</span>
            </span>

            <Link
              to="/analysis"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[3px] border border-[#D8D5CC] bg-[#FCFBF8] hover:border-[#1D2629] text-[11px] font-mono font-medium text-[#1D2629]"
            >
              <span>Run Gap Audit</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>

            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>

        <footer className="border-t border-[#D8D5CC] py-3.5 px-6 lg:px-8 text-[11px] font-mono text-[#5A656A] flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#F5F4F0]">
          <span>StudentPulse AI · Team Null Pointer</span>
          <span>Evidence -&gt; Insight -&gt; Action</span>
        </footer>
      </div>
    </div>
  );
};

export default DashboardLayout;
