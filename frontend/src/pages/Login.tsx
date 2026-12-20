import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ProjectLogo } from '../components/ProjectLogo';
import { Lock, User, AlertCircle, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    role: 'Super Admin',
    username: 'admin',
    password: 'AdminPassword123!',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    desc: 'Full system access & governance',
  },
  {
    role: 'SOC Analyst',
    username: 'soc_analyst',
    password: 'AnalystPassword123!',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    desc: 'Alerts, incidents & live threats',
  },
  {
    role: 'Faculty',
    username: 'faculty_user',
    password: 'FacultyPassword123!',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    desc: 'Monitoring & reports view',
  },
  {
    role: 'Student',
    username: 'student_user',
    password: 'StudentPassword123!',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    desc: 'Personal access dashboard',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('AdminPassword123!');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ username, password });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Subtle Light Grid Backdrop */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e135_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e135_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/70 overflow-hidden">
        {/* Left Brand & Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
          <div className="space-y-3">
            <ProjectLogo size={48} subtitle="Intelligent Campus Security System" />
            <div className="pt-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Sign in to Security Console
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Sri Siddhartha Institute of Technology (SSIT), Tumakuru &middot; M.Tech CSE Project
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center space-x-2 text-rose-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Username / Account ID
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-lg shadow-sm transition cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to SOC Dashboard'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Protected with JWT authentication, bcrypt hashing, and Role-Based Access Control (RBAC).</span>
          </div>
        </div>

        {/* Right Demo Credentials Panel */}
        <div className="lg:col-span-5 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100/70 px-2.5 py-1 rounded-full">
                Demo Access Credentials
              </span>
              <h2 className="text-sm font-bold text-slate-900 mt-2">
                Click any account to auto-fill
              </h2>
              <p className="text-[11px] text-slate-500">
                Use these seeded credentials to explore each RBAC permission tier.
              </p>
            </div>

            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acct) => {
                const isSelected = username === acct.username;
                return (
                  <button
                    key={acct.username}
                    type="button"
                    onClick={() => handleQuickLogin(acct.username, acct.password)}
                    className={`w-full text-left p-3 rounded-xl border transition bg-white hover:border-blue-400 hover:shadow-sm ${
                      isSelected ? 'border-blue-500 ring-2 ring-blue-500/15' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${acct.badgeClass}`}>
                        {acct.role}
                      </span>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                    </div>
                    <div className="font-mono text-[11px] text-slate-800 space-y-0.5">
                      <div>
                        <span className="text-slate-400">user:</span>{' '}
                        <span className="font-semibold">{acct.username}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">pass:</span>{' '}
                        <span className="font-semibold">{acct.password}</span>
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">{acct.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center font-mono">
            Light Mode Only &middot; CampusShield AI v1.0
          </div>
        </div>
      </div>
    </div>
  );
};
