import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GitCompare,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Milestone,
  Trash2,
  History,
  Compass,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

const SkillGapPage = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [activeGoal, setActiveGoal] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  const notify = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/analysis/skill-gap/history');
      setHistory(res.data || []);
    } catch (err) {
      console.error("Failed to fetch analysis history:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [rolesRes, goalsRes] = await Promise.all([
          api.get('/career/roles'),
          api.get('/career/goals')
        ]);
        const roleNames = (rolesRes.data || []).map(r => r.role_name).sort();
        setRoles(roleNames);
        const currentGoal = goalsRes.data?.[0]?.target_role;
        const initialRole = currentGoal && roleNames.includes(currentGoal)
          ? currentGoal
          : (roleNames[0] || 'Full Stack Developer');
        setActiveGoal(currentGoal || initialRole);
        setSelectedRole(initialRole);
        fetchHistory();
      } catch (err) {
        notify('error', 'Failed to load career roles.');
        setLoading(false);
      }
    };
    init();
  }, []);

  const runAnalysis = async (role) => {
    if (!role) return;
    setLoading(true);
    try {
      const res = await api.post('/analysis/skill-gap', { target_role: role });
      setAnalysis(res.data);
      fetchHistory();
    } catch (err) {
      notify('error', err.response?.data?.detail || 'Skill gap analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedRole) {
      runAnalysis(selectedRole);
    }
  }, [selectedRole]);

  const handleSetAsGoal = async () => {
    try {
      await api.post('/career/goals', { target_role: selectedRole });
      setActiveGoal(selectedRole);
      notify('success', `'${selectedRole}' saved as your primary career goal!`);
    } catch (err) {
      notify('error', 'Failed to save career goal.');
    }
  };

  const handleGenerateRoadmap = async () => {
    setGeneratingRoadmap(true);
    try {
      await api.post(`/roadmap/generate?target_role=${encodeURIComponent(selectedRole)}&force_regenerate=true`);
      navigate(`/roadmap?role=${encodeURIComponent(selectedRole)}`);
    } catch (err) {
      notify('error', 'Failed to generate learning roadmap.');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await api.delete(`/analysis/skill-gap/history/${id}`);
      fetchHistory();
    } catch (err) {
      notify('error', 'Failed to delete analysis record.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-md p-6 bg-[#FCFBF8] border border-[#D8D5CC]  flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-[#F4E5DC] text-[#C4663E] border border-[#E4C2B0] text-xs font-semibold mb-1">
            <GitCompare className="w-3.5 h-3.5" />
            <span>Deterministic Role Mapping</span>
          </div>
          <h2 className="text-xl font-bold text-[#1D2629]">AI-Powered Skill Gap Analysis</h2>
          <p className="text-xs text-[#5A656A] max-w-2xl leading-relaxed">
            Compares your recorded and verified skills against live industry benchmarks. High priority missing skills are highlighted to power your dynamic roadmap.
          </p>
        </div>

        {/* Dynamic Role Selector */}
        <div className="flex-shrink-0 w-full sm:w-auto space-y-2">
          <label className="block text-[11px] font-semibold text-[#5A656A]">Select Target Role</label>
          <div className="flex items-center gap-2">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full sm:w-56 px-3 py-2 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] font-semibold focus:outline-none focus:border-brand-500"
            >
              {roles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            {selectedRole && selectedRole !== activeGoal && (
              <button
                onClick={handleSetAsGoal}
                className="px-3 py-2 rounded-xl bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#C4663E] text-xs font-semibold border border-[#D8D5CC] flex items-center space-x-1 whitespace-nowrap"
                title="Save as primary career goal"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Set Goal</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {message.text && (
        <div className={`p-3 rounded-lg text-xs flex items-center space-x-2 ${
          message.type === 'success'
            ? 'bg-[#E2EFEA] border border-[#B7D5CB] text-[#2F6F5E]'
            : 'bg-[#F4E5DC] border border-[#E4C2B0] text-[#8C4325]'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-[#5A656A] text-xs">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          Running deterministic skill gap engine for {selectedRole}...
        </div>
      ) : analysis && (
        <div className="space-y-6 animate-fadeIn">
          {/* Readiness Score & AI Insights Card */}
          <div className="rounded-md p-6 bg-[#FCFBF8] border border-brand-500/25  flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#C4663E]" />
                <span className="text-xs font-bold text-[#C4663E] uppercase tracking-wider">
                  AI Educational Synthesis
                </span>
                {analysis.is_fallback && (
                  <span className="px-2 py-0.5 rounded bg-[#EAE7DF] text-[10px] text-[#5A656A] font-mono">
                    Deterministic Baseline
                  </span>
                )}
              </div>
              <p className="text-xs text-[#1D2629] leading-relaxed font-sans">
                {analysis.ai_insights}
              </p>
            </div>

            <div className="flex items-center space-x-4 bg-[#F5F4F0] p-4 rounded-xl border border-[#D8D5CC] flex-shrink-0">
              <div className="text-center">
                <span className="text-[10px] font-bold text-[#5A656A] uppercase tracking-wider block">Role Match</span>
                <span className="text-2xl font-extrabold text-[#2F6F5E]">{analysis.readiness_percentage}%</span>
                <span className="text-[10px] text-[#5A656A] block mt-0.5">{analysis.total_required_skills} Skills Audited</span>
              </div>
              <button
                onClick={handleGenerateRoadmap}
                disabled={generatingRoadmap}
                className="px-4 py-2.5 rounded-lg bg-[#1D2629] hover:bg-[#C4663E] text-[#FCFBF8] text-[#FCFBF8] font-semibold text-xs shadow-md transition-all flex items-center space-x-1.5"
              >
                <Milestone className="w-3.5 h-3.5" />
                <span>{generatingRoadmap ? 'Generating...' : 'Build Roadmap'}</span>
              </button>
            </div>
          </div>

          {/* 3 Categories */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#E4C2B0] space-y-3">
              <div className="flex items-center justify-between border-b border-[#D8D5CC] pb-3">
                <div className="flex items-center space-x-2">
                  <XCircle className="w-4 h-4 text-[#C4663E]" />
                  <h3 className="text-sm font-bold text-[#1D2629]">Missing Skills</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#F4E5DC] text-[#C4663E] text-xs font-mono font-bold">
                  {analysis.missing_skills.length}
                </span>
              </div>

              {analysis.missing_skills.length === 0 ? (
                <p className="text-xs text-[#5A656A] py-4 text-center">No completely missing skills.</p>
              ) : (
                <div className="space-y-2.5">
                  {analysis.missing_skills.map((s, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#F5F4F0] border border-[#E4C2B0] text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#1D2629]">{s.skill_name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F4E5DC] text-[#C4663E] font-semibold">
                          {s.priority} Priority
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5A656A]">{s.gap_reason}</p>
                      <span className="text-[10px] text-[#5A656A] font-mono mt-1 block">
                        Target requirement: {s.required_level}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#E0CEB3] space-y-3">
              <div className="flex items-center justify-between border-b border-[#D8D5CC] pb-3">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-[#9A6324]" />
                  <h3 className="text-sm font-bold text-[#1D2629]">Needs Improvement</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#F5ECDF] text-[#9A6324] border border-[#E0CEB3] text-xs font-mono font-bold">
                  {analysis.improving_skills.length}
                </span>
              </div>

              {analysis.improving_skills.length === 0 ? (
                <p className="text-xs text-[#5A656A] py-4 text-center">No skills needing level upgrade.</p>
              ) : (
                <div className="space-y-2.5">
                  {analysis.improving_skills.map((s, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#F5F4F0] border border-[#E0CEB3] text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#1D2629]">{s.skill_name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F5ECDF] text-[#9A6324] border border-[#E0CEB3] font-semibold">
                          {s.assessment_score !== null ? `Score: ${s.assessment_score}%` : `Current: ${s.student_level}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5A656A]">{s.gap_reason}</p>
                      <span className="text-[10px] text-[#5A656A] font-mono mt-1 block">
                        Required: {s.required_level}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#B7D5CB] space-y-3">
              <div className="flex items-center justify-between border-b border-[#D8D5CC] pb-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2F6F5E]" />
                  <h3 className="text-sm font-bold text-[#1D2629]">Strong Skills</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] text-xs font-mono font-bold">
                  {analysis.strong_skills.length}
                </span>
              </div>

              {analysis.strong_skills.length === 0 ? (
                <p className="text-xs text-[#5A656A] py-4 text-center">Take tests or update profile to record strong skills.</p>
              ) : (
                <div className="space-y-2.5">
                  {analysis.strong_skills.map((s, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#F5F4F0] border border-[#B7D5CB] text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#1D2629]">{s.skill_name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] font-semibold">
                          {s.assessment_score !== null ? `Verified ${s.assessment_score}%` : (s.student_level || 'Strong')}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5A656A]">{s.gap_reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Analysis History */}
      {history.length > 0 && (
        <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#D8D5CC]">
          <h3 className="text-sm font-bold text-[#1D2629] mb-3 flex items-center space-x-2">
            <History className="w-4 h-4 text-[#C4663E]" />
            <span>Recent Analysis History</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.map((h) => (
              <div key={h.id} className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[#1D2629] block">{h.target_role}</span>
                  <span className="text-[10px] text-[#5A656A]">
                    {new Date(h.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-[#2F6F5E]">{h.readiness_percentage}%</span>
                  <button
                    onClick={() => handleDeleteHistory(h.id)}
                    className="text-slate-500 hover:text-[#C4663E] p-1"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillGapPage;
