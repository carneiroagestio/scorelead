import { Link, useNavigate } from 'react-router-dom';
import { Target, LogOut } from 'lucide-react';
import { signOut, useAuth } from '../lib/auth';

export default function AdminHeader() {
  const navigate = useNavigate();
  const { user } = useAuth();

  async function handleLogout() {
    await signOut();
    navigate('/login', { replace: true });
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Target size={18} className="text-white" />
          </div>
          <span className="font-bold text-slate-900 tracking-tight">Scorelead</span>
          <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md ml-1">
            admin
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {user?.email && (
            <span className="text-sm text-slate-400 hidden sm:block">{user.email}</span>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 transition-colors"
          >
            <LogOut size={15} />
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
