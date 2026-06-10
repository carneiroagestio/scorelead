import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Building2, ChevronRight, ListChecks, Layers, X } from 'lucide-react';
import type { Company } from '../types';
import { listCompanies, createCompany } from '../lib/db';
import AdminHeader from '../components/AdminHeader';

export default function AdminHome() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    listCompanies()
      .then(setCompanies)
      .catch(() => setLoadError('Erro ao carregar empresas. Verifique a conexão com o Supabase.'))
      .finally(() => setLoading(false));
  }, []);

  function slugify(value: string) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-');
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;
    setFormError('');
    setCreating(true);
    try {
      const company = await createCompany(name.trim(), slug.trim());
      setCompanies((prev) => [company, ...prev]);
      closeForm();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setFormError(
        msg.includes('duplicate') || msg.includes('unique')
          ? `O slug "${slug}" já está em uso. Escolha outro.`
          : 'Erro ao criar empresa. Tente novamente.',
      );
    } finally {
      setCreating(false);
    }
  }

  function closeForm() {
    setShowForm(false);
    setName('');
    setSlug('');
    setSlugTouched(false);
    setFormError('');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Empresas</h1>
            <p className="text-sm text-slate-500 mt-1">
              Cada empresa tem seus próprios critérios, faixas e links de SDR.
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={16} />
            Nova empresa
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : loadError ? (
          <div className="text-center py-20">
            <p className="text-slate-500">{loadError}</p>
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
            <Building2 size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="font-semibold text-slate-700 mb-1">Nenhuma empresa ainda</p>
            <p className="text-sm text-slate-400 mb-6">
              Crie a primeira empresa para configurar o scoring e gerar links de SDR.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              <Plus size={16} />
              Criar empresa
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {companies.map((c) => (
              <Link
                key={c.id}
                to={`/admin/c/${c.id}`}
                className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-indigo-200 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Building2 size={20} className="text-indigo-600" />
                  </div>
                  <ChevronRight
                    size={18}
                    className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <h3 className="font-semibold text-slate-900 mb-0.5">{c.name}</h3>
                <p className="text-xs text-slate-400 font-mono mb-4">/{c.slug}</p>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <ListChecks size={13} />
                    {c.criteria.length} critério{c.criteria.length !== 1 ? 's' : ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <Layers size={13} />
                    {c.tiers.length} faixa{c.tiers.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* Modal de criação */}
      {showForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeForm(); }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Nova empresa</h2>
              <button
                onClick={closeForm}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nome da empresa
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slugTouched) setSlug(slugify(e.target.value));
                  }}
                  placeholder="Grupo H"
                  required
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Slug <span className="text-slate-400 font-normal">(usado nos links)</span>
                </label>
                <div className="flex items-center">
                  <span className="text-sm text-slate-400 bg-slate-50 border border-r-0 border-slate-200 rounded-l-xl px-3 py-2.5">
                    /c/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="grupo-h"
                    required
                    className="flex-1 px-3.5 py-2.5 rounded-r-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={creating || !name.trim() || !slug.trim()}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                  {creating ? 'Criando...' : 'Criar empresa'}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2.5 text-slate-600 rounded-xl text-sm hover:bg-slate-100 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
