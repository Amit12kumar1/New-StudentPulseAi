import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Send,
  Trash2
} from 'lucide-react';
import api from '../services/api';

const CATEGORIES = [
  'Technical Interview',
  'Programming',
  'DSA',
  'Database',
  'OOP',
  'Project Discussion',
  'HR Interview',
  'Communication Skills'
];

const InterviewPage = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [category, setCategory] = useState('Technical Interview');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [history, setHistory] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchHistory = async () => {
    try {
      const res = await api.get('/interview/history');
      setHistory(res.data || []);
    } catch (err) {
      console.error("Failed to load interview history:", err);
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
        const userRole = goalsRes.data?.[0]?.target_role;
        setSelectedRole(userRole && roleNames.includes(userRole) ? userRole : (roleNames[0] || 'Java Developer'));
      } catch (err) {
        setErrorMsg('Failed to load career roles.');
        setLoading(false);
      }
      fetchHistory();
    };
    init();
  }, []);

  const fetchQuestions = async () => {
    if (!selectedRole) return;
    setLoading(true);
    setErrorMsg('');
    setEvaluation(null);
    setStudentAnswer('');
    setShowHint(false);
    try {
      const res = await api.post('/interview/generate', {
        target_role: selectedRole,
        category: category,
        difficulty: difficulty
      });
      setQuestions(res.data || []);
      setSelectedQuestion(res.data?.length > 0 ? res.data[0] : null);
    } catch (err) {
      setErrorMsg('Failed to generate interview questions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedRole) {
      fetchQuestions();
    }
  }, [selectedRole, category, difficulty]);

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!studentAnswer.trim() || !selectedQuestion) return;
    setEvaluating(true);
    setErrorMsg('');
    try {
      const res = await api.post('/interview/evaluate', {
        target_role: selectedRole,
        category: selectedQuestion.category || category,
        difficulty: selectedQuestion.difficulty || difficulty,
        question: selectedQuestion.question,
        student_answer: studentAnswer,
        hint: selectedQuestion.hint || '',
        model_answer: selectedQuestion.model_answer || ''
      });
      setEvaluation(res.data);
      fetchHistory();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Evaluation failed. Please try again.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    try {
      await api.delete(`/interview/history/${sessionId}`);
      fetchHistory();
    } catch (err) {
      setErrorMsg('Failed to delete interview session.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-md p-6 bg-[#FCFBF8] border border-[#D8D5CC]  flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-[#F4E5DC] text-[#C4663E] border border-[#E4C2B0] text-xs font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Guided Technical Interview Prep</span>
          </div>
          <h2 className="text-xl font-bold text-[#1D2629]">Interview Preparation Simulator</h2>
          <p className="text-xs text-[#5A656A] max-w-2xl leading-relaxed">
            Practice answering role-specific technical, DSA, database, and behavioral questions. Responses are scored using Gemini AI or our transparent concept-keyword rubric.
          </p>
        </div>

        <div className="p-2.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] text-[11px] text-[#5A656A] max-w-xs flex-shrink-0">
          <p className="leading-snug">
            <strong>Notice:</strong> AI evaluations provide formative guidance only and do not constitute an official employer placement guarantee.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-[#F4E5DC] border border-[#E4C2B0] text-[#8C4325] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Selectors Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FCFBF8] border border-[#D8D5CC]">
        <div>
          <label className="block text-[11px] font-semibold text-[#5A656A] mb-1">Target Job Role</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
          >
            {roles.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#5A656A] mb-1">Interview Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#5A656A] mb-1">Difficulty Level</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
          >
            <option value="Beginner">Beginner (Foundations)</option>
            <option value="Intermediate">Intermediate (Real World)</option>
            <option value="Advanced">Advanced (Scale & System Design)</option>
          </select>
        </div>
      </div>

      {/* Question Selector Carousel */}
      {questions.length > 0 && (
        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {questions.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => {
                setSelectedQuestion(q);
                setEvaluation(null);
                setStudentAnswer('');
                setShowHint(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedQuestion?.id === q.id
                  ? 'bg-[#1D2629] text-[#FCFBF8]'
                  : 'bg-[#FCFBF8] text-[#5A656A] hover:text-[#1D2629] border border-[#D8D5CC]'
              }`}
            >
              Q{idx + 1}: {q.category}
            </button>
          ))}
        </div>
      )}

      {/* Main Interview Card */}
      {loading ? (
        <div className="py-20 text-center text-[#5A656A] text-xs">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          Generating questions for {selectedRole}...
        </div>
      ) : selectedQuestion ? (
        <div className="glass-card p-6 sm:p-7 rounded-md space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#5A656A]">
              <span className="font-mono">{selectedQuestion.category} • {selectedQuestion.difficulty}</span>
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-[#C4663E] hover:underline flex items-center space-x-1"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'View Concept Hint'}</span>
              </button>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#1D2629] leading-relaxed">
              {selectedQuestion.question}
            </h3>
          </div>

          {showHint && (
            <div className="p-3.5 rounded-xl bg-brand-950/30 border border-brand-800/40 text-xs text-[#C4663E]">
              <strong>Key Topics to Touch:</strong> {selectedQuestion.hint}
            </div>
          )}

          <form onSubmit={handleEvaluate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A656A] mb-1.5">
                Your Answer (Explain concepts, code architecture, and tradeoffs)
              </label>
              <textarea
                rows={5}
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Type your response as you would speak it in a technical interview round..."
                required
                className="w-full p-3.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500 font-sans leading-relaxed"
              />
              <div className="flex justify-between text-[11px] text-[#5A656A] mt-1">
                <span>Aim for 30+ words with specific terminology</span>
                <span>Word count: {studentAnswer.trim() ? studentAnswer.trim().split(/\s+/).length : 0}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={evaluating || !studentAnswer.trim()}
              className="px-6 py-2.5 rounded-lg bg-[#1D2629] hover:bg-[#C4663E] text-[#FCFBF8] text-[#FCFBF8] font-semibold text-xs shadow-md transition-all flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{evaluating ? 'Evaluating via Rubric...' : 'Submit Answer for AI Review'}</span>
            </button>
          </form>

          {evaluation && (
            <div className="pt-6 border-t border-[#D8D5CC] space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                    evaluation.score >= 70 ? 'bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB]' : 'bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB]'
                  }`}>
                    {evaluation.score}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#1D2629]">Objective Rubric Score</span>
                    <span className="text-[10px] text-[#5A656A] block">Out of 100 possible points</span>
                  </div>
                </div>
                {evaluation.is_fallback && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#EAE7DF] text-[#5A656A] font-mono">
                    Concept-Keyword Rubric
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#5A656A] leading-relaxed">
                <span className="font-bold text-[#1D2629] block mb-1">Evaluator Feedback:</span>
                {evaluation.feedback}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/30 text-xs">
                  <span className="font-bold text-[#2F6F5E] flex items-center space-x-1 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Identified Strengths</span>
                  </span>
                  <p className="text-[#5A656A]">{evaluation.strengths}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/30 text-xs">
                  <span className="font-bold text-[#9A6324] flex items-center space-x-1 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Missing Concepts / Refinements</span>
                  </span>
                  <p className="text-[#5A656A]">{evaluation.missing_concepts}</p>
                </div>
              </div>

              {evaluation.improved_answer && (
                <div className="p-4 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] text-xs space-y-1">
                  <span className="font-bold text-[#C4663E] block">Model Improved Response:</span>
                  <p className="text-[#5A656A] leading-relaxed">{evaluation.improved_answer}</p>
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* Past Practice History */}
      {history.length > 0 && (
        <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#D8D5CC]">
          <h3 className="text-sm font-bold text-[#1D2629] mb-3">Your Interview Practice Sessions</h3>
          <div className="space-y-3">
            {history.map((s) => (
              <div key={s.session_id} className="p-4 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1D2629]">{s.target_role} ({s.category} • {s.difficulty})</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-[#5A656A]">{new Date(s.created_at).toLocaleDateString()}</span>
                    <button
                      onClick={() => handleDeleteSession(s.session_id)}
                      className="text-slate-500 hover:text-[#C4663E] p-1"
                      title="Delete session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {s.responses.map((r) => (
                  <div key={r.id} className="p-2.5 rounded-lg bg-[#FCFBF8] border border-[#D8D5CC] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-[#1D2629]">Q: {r.question}</p>
                      <span className="font-bold text-[#2F6F5E] flex-shrink-0">{r.score}/100</span>
                    </div>
                    <p className="text-[#5A656A] text-[11px]">Feedback: {r.feedback}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewPage;
