import React, { useState, useEffect } from 'react';
import {
  FolderGit2,
  CheckCircle2,
  Plus,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import api from '../services/api';

const ProjectsPage = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const notify = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3500);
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
        const userRole = goalsRes.data?.[0]?.target_role;
        setSelectedRole(userRole && roleNames.includes(userRole) ? userRole : (roleNames[0] || 'Full Stack Developer'));
      } catch (err) {
        notify('error', 'Failed to load career roles.');
        setLoading(false);
      }
    };
    init();
  }, []);

  const fetchRecommendations = async (role) => {
    if (!role) return;
    setLoading(true);
    try {
      const res = await api.get(`/resources/projects?role=${encodeURIComponent(role)}`);
      setRecommendations(res.data.recommendations || []);
    } catch (err) {
      console.error("Failed to fetch project recommendations:", err);
      notify('error', 'Failed to load project recommendations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedRole) {
      fetchRecommendations(selectedRole);
    }
  }, [selectedRole]);

  const handleAdoptProject = async (project) => {
    try {
      await api.post('/projects', {
        title: project.title,
        description: project.description,
        technologies: project.technologies.join(', '),
        status: 'In Progress'
      });
      setRecommendations(prev =>
        prev.map(p => p.title === project.title ? { ...p, already_saved: true } : p)
      );
      notify('success', `"${project.title}" has been saved to your Student Profile!`);
    } catch (err) {
      notify('error', err.response?.data?.detail || 'Failed to adopt project.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-md p-6 bg-[#FCFBF8] border border-[#D8D5CC]  flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-[#F5F4F0] text-[#1D2629] border border-[#D8D5CC] text-xs font-semibold mb-1">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Applied Portfolio Builder</span>
          </div>
          <h2 className="text-xl font-bold text-[#1D2629]">AI-Recommended Industry Projects</h2>
          <p className="text-xs text-[#5A656A] max-w-2xl leading-relaxed">
            Automatically ranked by how many of your <strong>current skill gaps</strong> each capstone closes. Adopt directly into your portfolio with one click.
          </p>
        </div>

        <div className="flex-shrink-0 w-full sm:w-auto">
          <label className="block text-[11px] font-semibold text-[#5A656A] mb-1">Target Role Filter</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full sm:w-60 px-3 py-2 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] font-semibold focus:outline-none focus:border-violet-500"
          >
            {roles.map(role => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </div>
      </div>

      {message.text && (
        <div className={`p-3.5 rounded-lg text-xs flex items-center space-x-2 ${
          message.type === 'success'
            ? 'bg-[#E2EFEA] border border-[#B7D5CB] text-[#2F6F5E]'
            : 'bg-[#F4E5DC] border border-[#E4C2B0] text-[#8C4325]'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-[#5A656A] text-xs">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          Synthesizing role-aligned project recommendations...
        </div>
      ) : recommendations.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#FCFBF8] border border-[#D8D5CC] text-xs text-[#5A656A]">
          No project blueprints found for this role.
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((proj, idx) => {
            const isExpanded = expandedIndex === idx;
            const isAdded = proj.already_saved;
            return (
              <div
                key={proj.title}
                className="glass-card-hover p-6 rounded-md space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#F5F4F0] text-[#1D2629] border border-[#D8D5CC]">
                        {proj.difficulty_level}
                      </span>
                      <h3 className="text-base font-bold text-[#1D2629]">{proj.title}</h3>
                    </div>
                    <p className="text-xs text-[#5A656A] mt-1 max-w-3xl leading-relaxed">
                      {proj.description}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <button
                      onClick={() => handleAdoptProject(proj)}
                      disabled={isAdded}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors ${
                        isAdded
                          ? 'bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] cursor-default'
                          : 'bg-[#1D2629] text-[#FCFBF8] hover:bg-[#C4663E] text-[#FCFBF8] shadow-sm'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Saved to Profile</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adopt Project</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                      className="p-1.5 rounded-lg bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#5A656A] text-xs"
                      title={isExpanded ? 'Collapse' : 'Expand Blueprint'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Matched Missing Skills Indicator */}
                {proj.matched_missing_skills && proj.matched_missing_skills.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl bg-teal-950/30 border border-teal-800/30">
                    <Sparkles className="w-3.5 h-3.5 text-[#2F6F5E] mr-1" />
                    <span className="text-[11px] font-semibold text-[#2F6F5E] mr-1">Closes Your Gaps:</span>
                    {proj.matched_missing_skills.map((ms) => (
                      <span key={ms} className="px-2 py-0.5 rounded bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] text-[10px] font-mono">
                        {ms}
                      </span>
                    ))}
                  </div>
                )}

                {/* Tech Stack Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider mr-1">Stack:</span>
                  {proj.technologies.map((t, tIdx) => (
                    <span key={tIdx} className="px-2 py-0.5 rounded bg-[#F5F4F0] border border-[#D8D5CC] text-[11px] font-mono text-[#2F6F5E]">
                      {t}
                    </span>
                  ))}
                </div>

                {isExpanded && (
                  <div className="pt-4 border-t border-[#D8D5CC] space-y-4 animate-fadeIn">
                    <div className="p-3.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                      <span className="text-[10px] font-bold text-[#5A656A] uppercase tracking-wider block mb-1">
                        Problem Statement
                      </span>
                      <p className="text-xs text-[#5A656A] leading-relaxed">{proj.problem_statement}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] space-y-2">
                        <span className="text-[10px] font-bold text-[#5A656A] uppercase tracking-wider block">
                          Core Features to Implement
                        </span>
                        <ul className="space-y-1.5 text-xs text-[#5A656A]">
                          {proj.features.map((f, fIdx) => (
                            <li key={fIdx} className="flex items-start space-x-2">
                              <span className="text-[#C4663E] font-bold">•</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] space-y-2">
                        <span className="text-[10px] font-bold text-[#5A656A] uppercase tracking-wider block">
                          Suggested Architectural Steps
                        </span>
                        <ol className="space-y-1.5 text-xs text-[#5A656A] list-decimal list-inside">
                          {proj.implementation_steps.map((st, sIdx) => (
                            <li key={sIdx} className="leading-relaxed">{st}</li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-violet-950/30 border border-violet-800/30 text-xs text-[#1D2629] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span><strong>Expected Outcome:</strong> {proj.expected_outcome}</span>
                      <span className="text-[10px] font-mono text-[#5A656A]">Skills Developed: {proj.skills_developed.join(', ')}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
