import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import type { Assessment, Company, SDR } from '../types';
import { getCompanyBySlug, getSDRByToken, listAssessments } from '../lib/db';

export default function History() {
  const { companySlug, sdrToken } = useParams<{ companySlug: string; sdrToken: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [sdr, setSDR] = useState<SDR | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const c = await getCompanyBySlug(companySlug!);
        if (!c) { setError('Empresa não encontrada.'); return; }
        const s = await getSDRByToken(c.id, sdrToken!);
        if (!s) { setError('Link inválido.'); return; }
        setCompany(c);
        setSDR(s);
        const list = await listAssessments(c.id, s.id);
        setAssessments(list);
      } catch (e) {
        setError('Erro ao carregar histórico.');
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [companySlug, sdrToken]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <p className="text-slate-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link
          to={`/c/${companySlug}/${sdrToken}`}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wide">{company?.name}</p>
          <h1 className="text-xl font-bold text-slate-800">Histórico — {sdr?.name}</h1>
        </div>
      </div>

      {assessments.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-lg font-medium mb-1">Nenhuma avaliação ainda</p>
          <p className="text-sm">As avaliações que você exportar aparecerão aqui.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assessments.map((a) => {
            const isOpen = expanded === a.id;
            const tierColor = company?.tiers.find((t) => t.id === a.tierId)?.color;

            return (
              <div
                key={a.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden"
              >
                <button
                  onClick={() => setExpanded(isOpen ? null : a.id)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: a.disqualified ? '#dc2626' : (tierColor ?? '#94a3b8'),
                      }}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">
                        {a.leadName || '(sem nome)'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {a.createdAt.toLocaleDateString('pt-BR')} às{' '}
                        {a.createdAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {a.disqualified ? (
                      <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                        Desqualificado
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-600">
                        {a.totalPoints}/{a.maxPoints} ({a.percent}%)
                      </span>
                    )}
                    {isOpen ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 p-4">
                    <pre className="text-xs text-slate-600 font-mono whitespace-pre-wrap bg-slate-50 rounded-lg p-3">
                      {a.exportedText}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
