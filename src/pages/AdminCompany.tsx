import { useEffect, useState, useMemo } from 'react';
import type { ReactNode, HTMLAttributes } from 'react';
import { useParams, Link } from 'react-router-dom';
import { nanoid } from 'nanoid';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  Trash2,
  ArrowLeft,
  Copy,
  Check,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  GripVertical,
} from 'lucide-react';

import type { Company, Criterion, Option, Tier, SDR } from '../types';
import { getCompany, updateCompany, listSDRs, createSDR, deleteSDR } from '../lib/db';
import AdminHeader from '../components/AdminHeader';

// Wrapper sortable: aplica transform/transition no card e entrega as props
// da alça de arrasto via render prop, para o input de label continuar editável.
function SortableCard({
  id,
  children,
}: {
  id: string;
  children: (handleProps: HTMLAttributes<HTMLElement>) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : undefined,
        position: 'relative',
      }}
    >
      {children({ ...attributes, ...listeners } as HTMLAttributes<HTMLElement>)}
    </div>
  );
}

export default function AdminCompany() {
  const { companyId } = useParams<{ companyId: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [sdrs, setSDRs] = useState<SDR[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedCriteria, setExpandedCriteria] = useState<Record<string, boolean>>({});
  const [newSDRName, setNewSDRName] = useState('');
  const [addingSDR, setAddingSDR] = useState(false);

  // Arrasto só inicia após 5px de movimento — cliques nos inputs seguem normais
  const dndSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  useEffect(() => {
    Promise.all([getCompany(companyId!), listSDRs(companyId!)]).then(([c, s]) => {
      if (c) {
        setCompany(c);
        const expanded: Record<string, boolean> = {};
        c.criteria.forEach((cr) => { expanded[cr.id] = true; });
        setExpandedCriteria(expanded);
      }
      setSDRs(s);
      setLoading(false);
    });
  }, [companyId]);

  // ─── Validation ─────────────────────────────────────────────────────────────

  const tierWarnings = useMemo(() => {
    if (!company) return [];
    const sorted = [...company.tiers].sort((a, b) => a.min - b.min);
    const warnings: string[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      if (curr.min > prev.max + 1) {
        warnings.push(`Lacuna entre ${prev.label} (até ${prev.max}%) e ${curr.label} (de ${curr.min}%)`);
      }
      if (curr.min <= prev.max) {
        warnings.push(`Sobreposição entre ${prev.label} e ${curr.label}`);
      }
    }
    return warnings;
  }, [company?.tiers]);

  const maxPoints = useMemo(() => {
    if (!company) return 0;
    return company.criteria.reduce((sum, c) => {
      const max = c.options.reduce((m, o) => Math.max(m, o.points), 0);
      return sum + max;
    }, 0);
  }, [company?.criteria]);

  // ─── Save ────────────────────────────────────────────────────────────────────

  async function save(updated: Company) {
    setSaving(true);
    try {
      await updateCompany(updated.id, {
        criteria: updated.criteria,
        tiers: updated.tiers,
        name: updated.name,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  function update(patch: Partial<Company>) {
    if (!company) return;
    const updated = { ...company, ...patch };
    setCompany(updated);
    save(updated);
  }

  // ─── Criteria ────────────────────────────────────────────────────────────────

  function addCriterion() {
    if (!company) return;
    const newC: Criterion = {
      id: nanoid(),
      label: 'Novo critério',
      description: '',
      order: company.criteria.length,
      options: [],
    };
    const criteria = [...company.criteria, newC];
    setExpandedCriteria((prev) => ({ ...prev, [newC.id]: true }));
    update({ criteria });
  }

  function removeCriterion(id: string) {
    if (!company) return;
    update({ criteria: company.criteria.filter((c) => c.id !== id) });
  }

  function updateCriterion(id: string, patch: Partial<Criterion>) {
    if (!company) return;
    const criteria = company.criteria.map((c) => (c.id === id ? { ...c, ...patch } : c));
    update({ criteria });
  }

  function handleCriteriaDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!company || !over || active.id === over.id) return;
    const sorted = [...company.criteria].sort((a, b) => a.order - b.order);
    const oldIndex = sorted.findIndex((c) => c.id === active.id);
    const newIndex = sorted.findIndex((c) => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(sorted, oldIndex, newIndex).map((c, i) => ({ ...c, order: i }));
    update({ criteria: reordered });
  }

  // ─── Options ─────────────────────────────────────────────────────────────────

  function addOption(criterionId: string) {
    if (!company) return;
    const criterion = company.criteria.find((c) => c.id === criterionId)!;
    const newOpt: Option = {
      id: nanoid(),
      label: 'Nova opção',
      points: 0,
      isKnockout: false,
      order: criterion.options.length,
    };
    updateCriterion(criterionId, { options: [...criterion.options, newOpt] });
  }

  function removeOption(criterionId: string, optionId: string) {
    if (!company) return;
    const criterion = company.criteria.find((c) => c.id === criterionId)!;
    updateCriterion(criterionId, {
      options: criterion.options.filter((o) => o.id !== optionId),
    });
  }

  function updateOption(criterionId: string, optionId: string, patch: Partial<Option>) {
    if (!company) return;
    const criterion = company.criteria.find((c) => c.id === criterionId)!;
    updateCriterion(criterionId, {
      options: criterion.options.map((o) => (o.id === optionId ? { ...o, ...patch } : o)),
    });
  }

  // ─── Tiers ───────────────────────────────────────────────────────────────────

  function addTier() {
    if (!company) return;
    const newTier: Tier = {
      id: nanoid(),
      label: 'Nova faixa',
      min: 0,
      max: 100,
      color: '#6366f1',
      action: '',
    };
    update({ tiers: [...company.tiers, newTier] });
  }

  function removeTier(id: string) {
    if (!company) return;
    update({ tiers: company.tiers.filter((t) => t.id !== id) });
  }

  function updateTier(id: string, patch: Partial<Tier>) {
    if (!company) return;
    update({ tiers: company.tiers.map((t) => (t.id === id ? { ...t, ...patch } : t)) });
  }

  // ─── SDRs ────────────────────────────────────────────────────────────────────

  async function handleAddSDR(e: React.FormEvent) {
    e.preventDefault();
    if (!company || !newSDRName.trim()) return;
    setAddingSDR(true);
    try {
      const sdr = await createSDR(company.id, newSDRName.trim());
      setSDRs((prev) => [...prev, sdr]);
      setNewSDRName('');
    } finally {
      setAddingSDR(false);
    }
  }

  async function handleDeleteSDR(sdrId: string) {
    if (!company) return;
    await deleteSDR(company.id, sdrId);
    setSDRs((prev) => prev.filter((s) => s.id !== sdrId));
  }

  function copyLink(sdr: SDR) {
    const url = `${window.location.origin}/c/${company!.slug}/${sdr.token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(sdr.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  if (loading || !company) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const sortedCriteria = [...company.criteria].sort((a, b) => a.order - b.order);
  const sortedTiers = [...company.tiers].sort((a, b) => b.min - a.min);

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader />
      <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link
          to="/admin"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <input
            type="text"
            value={company.name}
            onChange={(e) => setCompany({ ...company, name: e.target.value })}
            onBlur={() => update({ name: company.name })}
            className="text-2xl font-bold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none transition-colors"
          />
          <p className="text-xs text-slate-400 mt-0.5">/{company.slug}</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-xs text-green-600 font-medium flex items-center gap-1">
              <Check size={14} /> Salvo
            </span>
          )}
          {saving && (
            <span className="text-xs text-slate-400">Salvando...</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Criteria column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-700">Critérios</h2>
            <button
              onClick={addCriterion}
              className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
            >
              <Plus size={14} /> Adicionar
            </button>
          </div>

          <DndContext
            sensors={dndSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleCriteriaDragEnd}
          >
          <SortableContext
            items={sortedCriteria.map((c) => c.id)}
            strategy={verticalListSortingStrategy}
          >
          {sortedCriteria.map((criterion) => {
            const isExpanded = expandedCriteria[criterion.id] !== false;
            return (
              <SortableCard key={criterion.id} id={criterion.id}>
              {(handleProps) => (
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Criterion header */}
                <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-100">
                  <span
                    {...handleProps}
                    className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing touch-none"
                    title="Arraste para reordenar"
                  >
                    <GripVertical size={16} />
                  </span>
                  <button
                    onClick={() =>
                      setExpandedCriteria((prev) => ({ ...prev, [criterion.id]: !isExpanded }))
                    }
                    className="text-slate-400 hover:text-slate-600"
                  >
                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                  <input
                    type="text"
                    value={criterion.label}
                    onChange={(e) => updateCriterion(criterion.id, { label: e.target.value })}
                    className="flex-1 font-semibold text-slate-800 bg-transparent focus:outline-none text-sm"
                  />
                  <button
                    onClick={() => removeCriterion(criterion.id)}
                    className="text-slate-300 hover:text-red-400 transition-colors p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {isExpanded && (
                  <div className="p-4 space-y-3">
                    <input
                      type="text"
                      value={criterion.description}
                      onChange={(e) => updateCriterion(criterion.id, { description: e.target.value })}
                      placeholder="Descrição (opcional)"
                      className="w-full text-xs text-slate-500 bg-transparent border-b border-slate-100 focus:outline-none focus:border-indigo-300 pb-1"
                    />

                    {/* Options */}
                    <div className="space-y-2">
                      {[...criterion.options]
                        .sort((a, b) => a.order - b.order)
                        .map((option) => (
                          <div
                            key={option.id}
                            className="flex items-center gap-2 p-2 rounded-lg border border-slate-100 hover:border-slate-200 bg-slate-50"
                          >
                            <input
                              type="text"
                              value={option.label}
                              onChange={(e) =>
                                updateOption(criterion.id, option.id, { label: e.target.value })
                              }
                              className="flex-1 text-sm text-slate-700 bg-transparent focus:outline-none min-w-0"
                            />
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <span className="text-xs text-slate-400">pts</span>
                              <input
                                type="number"
                                value={option.points}
                                onChange={(e) =>
                                  updateOption(criterion.id, option.id, {
                                    points: Number(e.target.value),
                                  })
                                }
                                className="w-14 text-sm font-bold text-center border border-slate-200 rounded-md px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                              />
                            </div>
                            <label
                              className="flex items-center gap-1 cursor-pointer flex-shrink-0"
                              title="Red flag (desqualificador)"
                            >
                              <input
                                type="checkbox"
                                checked={option.isKnockout}
                                onChange={(e) =>
                                  updateOption(criterion.id, option.id, {
                                    isKnockout: e.target.checked,
                                  })
                                }
                                className="w-3 h-3 accent-red-500"
                              />
                              <span className="text-xs text-red-500">🚩</span>
                            </label>
                            <button
                              onClick={() => removeOption(criterion.id, option.id)}
                              className="text-slate-300 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                    </div>

                    <button
                      onClick={() => addOption(criterion.id)}
                      className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium"
                    >
                      <Plus size={12} /> Adicionar opção
                    </button>
                  </div>
                )}
              </div>
              )}
              </SortableCard>
            );
          })}
          </SortableContext>
          </DndContext>
        </div>

        {/* Right column: Tiers + SDRs */}
        <div className="space-y-6">
          {/* Tiers */}
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-700 text-sm">Faixas</h2>
              <button
                onClick={addTier}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
              >
                <Plus size={12} /> Adicionar
              </button>
            </div>

            {/* Max preview */}
            <div className="mb-4 bg-slate-50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Pontuação máxima possível</p>
              <p className="text-2xl font-bold text-indigo-600">{maxPoints} pts</p>
            </div>

            {tierWarnings.length > 0 && (
              <div className="mb-3 space-y-1">
                {tierWarnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs text-amber-700 bg-amber-50 rounded-lg p-2">
                    <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {sortedTiers.map((tier) => (
                <div key={tier.id} className="space-y-2 p-3 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={tier.color}
                      onChange={(e) => updateTier(tier.id, { color: e.target.value })}
                      className="w-7 h-7 rounded border border-slate-200 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={tier.label}
                      onChange={(e) => updateTier(tier.id, { label: e.target.value })}
                      className="flex-1 text-sm font-semibold text-slate-800 bg-transparent focus:outline-none"
                    />
                    <button
                      onClick={() => removeTier(tier.id)}
                      className="text-slate-300 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <input
                      type="number"
                      value={tier.min}
                      min={0}
                      max={100}
                      onChange={(e) => updateTier(tier.id, { min: Number(e.target.value) })}
                      className="w-14 border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    />
                    <span className="text-slate-400">% a</span>
                    <input
                      type="number"
                      value={tier.max}
                      min={0}
                      max={100}
                      onChange={(e) => updateTier(tier.id, { max: Number(e.target.value) })}
                      className="w-14 border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    />
                    <span className="text-slate-400">%</span>
                  </div>
                  <input
                    type="text"
                    value={tier.action}
                    onChange={(e) => updateTier(tier.id, { action: e.target.value })}
                    placeholder="Ação recomendada..."
                    className="w-full text-xs text-slate-500 bg-transparent border-b border-slate-100 focus:outline-none focus:border-indigo-300 pb-1"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* SDRs */}
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h2 className="font-semibold text-slate-700 text-sm mb-4">SDRs</h2>

            <form onSubmit={handleAddSDR} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newSDRName}
                onChange={(e) => setNewSDRName(e.target.value)}
                placeholder="Nome do SDR"
                className="flex-1 text-sm px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-400"
              />
              <button
                type="submit"
                disabled={addingSDR || !newSDRName.trim()}
                className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-indigo-700 transition-colors"
              >
                <Plus size={16} />
              </button>
            </form>

            <div className="space-y-2">
              {sdrs.map((sdr) => (
                <div
                  key={sdr.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <span className="text-sm font-medium text-slate-700 truncate">{sdr.name}</span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => copyLink(sdr)}
                      className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium px-2 py-1 rounded-md hover:bg-indigo-50 transition-colors"
                    >
                      {copiedId === sdr.id ? <Check size={12} /> : <Copy size={12} />}
                      {copiedId === sdr.id ? 'Copiado' : 'Link'}
                    </button>
                    <button
                      onClick={() => handleDeleteSDR(sdr.id)}
                      className="text-slate-300 hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {sdrs.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-2">
                  Nenhum SDR ainda
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
