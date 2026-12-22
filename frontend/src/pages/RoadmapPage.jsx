import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Milestone,
  CheckCircle2,
  Clock,
  ExternalLink,
  BookOpen,
  RefreshCw,
  Plus,
  Trash2,
  Calendar,
  AlertCircle,
  X
} from 'lucide-react';
import api from '../services/api';

const PHASES = [
  'Phase 1: Core Foundations',
  'Phase 2: Core Stack & Databases',
  'Phase 3: Frameworks, Tools & Capstone',
  'Phase 4: Placement & Interview Prep'
];

const RoadmapPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const roleParam = searchParams.get('role') || '';
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(roleParam);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [taskForm, setTaskForm] = useState({
    phase: PHASES[0],
    title: '',
    description: '',
    priority: 'High',
    duration_weeks: 1,
    due_date: ''
  });

  const notify = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const fetchRoadmap = async (role = '') => {
    try {
      const url = role ? `/roadmap?role=${encodeURIComponent(role)}` : '/roadmap';
      const res = await api.get(url);
      setRoadmap(res.data);
      if (!selectedRole) setSelectedRole(res.data.target_role);
    } catch (err) {
      console.error("Failed to load roadmap:", err);
      notify('error', 'Failed to load learning roadmap.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/career/roles')
      .then((res) => setRoles((res.data || []).map(r => r.role_name).sort()))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchRoadmap(roleParam);
  }, [roleParam]);

  const handleRoleSwitch = (newRole) => {
    setSelectedRole(newRole);
    setLoading(true);
    setSearchParams({ role: newRole });
  };

  const handleRegenerate = async () => {
    const role = selectedRole || roadmap?.target_role || 'Full Stack Developer';
    setRegenerating(true);
    try {
      const res = await api.post(`/roadmap/generate?target_role=${encodeURIComponent(role)}&force_regenerate=true`);
      setRoadmap(res.data);
      notify('success', `Roadmap regenerated dynamically from your latest ${role} skill gaps!`);
    } catch (err) {
      notify('error', 'Failed to regenerate roadmap.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/roadmap/tasks/${taskId}`, { status: newStatus });
      fetchRoadmap(roadmap?.target_role || selectedRole);
    } catch (err) {
      notify('error', 'Error updating task status.');
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!roadmap || !taskForm.title.trim()) return;
    try {
      await api.post(`/roadmap/${roadmap.id}/tasks`, {
        ...taskForm,
        duration_weeks: parseInt(taskForm.duration_weeks, 10) || 1
      });
      setShowAddModal(false);
      setTaskForm({ phase: PHASES[0], title: '', description: '', priority: 'High', duration_weeks: 1, due_date: '' });
      fetchRoadmap(roadmap.target_role);
      notify('success', 'Custom milestone added!');
    } catch (err) {
      notify('error', 'Failed to add custom milestone.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/roadmap/tasks/${taskId}`);
      fetchRoadmap(roadmap?.target_role || selectedRole);
      notify('success', 'Milestone removed.');
    } catch (err) {
      notify('error', 'Failed to remove milestone.');
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-[#5A656A] text-xs">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Structuring personalized learning roadmap...
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="p-8 text-center bg-[#FCFBF8] rounded-2xl border border-[#D8D5CC] text-xs text-[#5A656A]">
        No active roadmap found. Please run a skill gap analysis to generate one.
      </div>
    );
  }

  const groupedTasks = (roadmap.tasks || []).reduce((acc, task) => {
    if (!acc[task.phase]) acc[task.phase] = [];
    acc[task.phase].push(task);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-md p-6 bg-[#FCFBF8] border border-[#D8D5CC]  flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-[#F4E5DC] text-[#C4663E] border border-[#E4C2B0] text-xs font-semibold">
              <Milestone className="w-3.5 h-3.5" />
              <span>Target Role:</span>
              <select
                value={selectedRole || roadmap.target_role}
                onChange={(e) => handleRoleSwitch(e.target.value)}
                className="bg-transparent text-[#C4663E] font-bold focus:outline-none cursor-pointer"
              >
                {roles.map((r) => (
                  <option key={r} value={r} className="bg-[#FCFBF8] text-[#1D2629]">{r}</option>
                ))}
              </select>
            </div>
          </div>
          <h2 className="text-xl font-bold text-[#1D2629]">{roadmap.title}</h2>
          <p className="text-xs text-[#5A656A] max-w-2xl leading-relaxed">
            Dynamically built from your missing and improving competencies with real due dates and curated documentation links.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="px-3 py-1.5 rounded-lg bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#1D2629] text-xs font-semibold border border-[#D8D5CC] flex items-center space-x-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
              <span>{regenerating ? 'Refreshing...' : 'Sync from Latest Gaps'}</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 rounded-lg bg-[#1D2629] text-[#FCFBF8] hover:bg-[#C4663E] text-[#FCFBF8] text-xs font-semibold flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Milestone</span>
            </button>
          </div>
        </div>

        {/* Progress Card */}
        <div className="p-4 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] flex items-center space-x-4 flex-shrink-0">
          <div className="text-center">
            <span className="text-[10px] text-[#5A656A] uppercase tracking-wider font-semibold block">Milestones Done</span>
            <span className="text-2xl font-extrabold text-[#1D2629]">
              {roadmap.completed_tasks} / {roadmap.total_tasks}
            </span>
          </div>
          <div className="w-28">
            <div className="flex justify-between text-[10px] text-[#C4663E] font-mono mb-1">
              <span>Progress</span>
              <span>{roadmap.progress_percentage}%</span>
            </div>
            <div className="w-full bg-[#EAE7DF] rounded-full h-2">
              <div
                className="bg-brand-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${roadmap.progress_percentage}%` }}
              ></div>
            </div>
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

      {/* 4-Phase Timeline */}
      <div className="space-y-6">
        {Object.entries(groupedTasks).map(([phaseName, tasks], pIdx) => (
          <div key={phaseName} className="glass-card p-6 rounded-md space-y-4">
            <div className="flex items-center justify-between border-b border-[#D8D5CC] pb-3">
              <div className="flex items-center space-x-3">
                <span className="w-7 h-7 rounded-lg bg-[#F4E5DC] text-[#C4663E] border border-[#E4C2B0] flex items-center justify-center font-bold text-xs">
                  {pIdx + 1}
                </span>
                <h3 className="text-sm font-bold text-[#1D2629]">{phaseName}</h3>
              </div>
              <span className="text-[11px] font-mono text-[#5A656A]">
                {tasks.filter(t => t.status === 'Completed').length}/{tasks.length} Completed
              </span>
            </div>

            <div className="space-y-3">
              {tasks.map((task) => {
                const isCompleted = task.status === 'Completed';
                const isInProgress = task.status === 'In Progress';
                return (
                  <div
                    key={task.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      isCompleted
                        ? 'bg-[#F5F4F0] border-[#D8D5CC] opacity-85'
                        : isInProgress
                        ? 'bg-[#F5F4F0] border-[#D8D5CC]'
                        : 'bg-[#F5F4F0] border-[#D8D5CC] hover:border-[#D8D5CC]'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <button
                        onClick={() => handleStatusChange(task.id, isCompleted ? 'Pending' : 'Completed')}
                        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center transition-colors flex-shrink-0 ${
                          isCompleted
                            ? 'bg-[#2F6F5E] text-[#FCFBF8]'
                            : 'border border-[#D8D5CC] hover:border-brand-500 bg-[#FCFBF8]'
                        }`}
                      >
                        {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className={`text-xs font-bold ${isCompleted ? 'text-[#5A656A] line-through' : 'text-[#1D2629]'}`}>
                            {task.title}
                          </h4>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                            task.priority === 'High'
                              ? 'bg-[#F4E5DC] text-[#C4663E]'
                              : task.priority === 'Medium'
                              ? 'bg-[#F5ECDF] text-[#9A6324] border border-[#E0CEB3]'
                              : 'bg-[#EAE7DF] text-[#5A656A]'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="text-xs text-[#5A656A] mt-1 leading-relaxed">
                          {task.description}
                        </p>

                        {task.resources && task.resources.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {task.resources.map((res, rIdx) => (
                              <a
                                key={rIdx}
                                href={res.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-[#FCFBF8] border border-[#D8D5CC] text-[11px] text-[#C4663E] hover:text-[#C4663E] hover:border-brand-500/40 transition-colors"
                              >
                                <BookOpen className="w-3 h-3" />
                                <span>{res.title}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-end sm:self-center flex-shrink-0">
                      <span className="text-[11px] text-[#5A656A] flex items-center space-x-1 font-mono">
                        <Clock className="w-3 h-3" />
                        <span>{task.duration_weeks}w</span>
                      </span>
                      {task.due_date && (
                        <span className="text-[10px] text-[#5A656A] flex items-center space-x-1 font-mono">
                          <Calendar className="w-3 h-3" />
                          <span>{task.due_date}</span>
                        </span>
                      )}
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#D8D5CC] text-xs font-semibold text-[#1D2629] focus:outline-none focus:border-brand-500"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 text-slate-500 hover:text-[#C4663E]"
                        title="Delete milestone"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Milestone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2629]/45 p-4">
          <div className="bg-[#FCFBF8] border border-[#D8D5CC] rounded-2xl p-6 max-w-md w-full ">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#1D2629]">Add Custom Milestone</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#5A656A] hover:text-[#1D2629]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddTask} className="space-y-3">
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Phase</label>
                <select
                  value={taskForm.phase}
                  onChange={(e) => setTaskForm({ ...taskForm, phase: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                >
                  {PHASES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Milestone Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solve Blind 75 Dynamic Programming"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Key goals, deliverables, or resources..."
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs text-[#5A656A] mb-1">Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#5A656A] mb-1">Weeks</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={taskForm.duration_weeks}
                    onChange={(e) => setTaskForm({ ...taskForm, duration_weeks: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A656A] mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskForm.due_date}
                    onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629]"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-1.5 rounded-lg bg-[#EAE7DF] text-xs text-[#5A656A]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#1D2629] text-[#FCFBF8] hover:bg-[#C4663E] text-[#FCFBF8] font-semibold text-xs">
                  Add Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoadmapPage;
