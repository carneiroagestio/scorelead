import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { History, Send } from 'lucide-react';

import type { Company, SDR, Selections, Option } from '../types';
import { computeScore, generateExportText } from '../lib/scoring';
import { getCompanyBySlug, getSDRByToken, saveAssessment } from '../lib/db';
import { MOCK_COMPANY } from '../lib/mockData';

import ScoreBar from '../components/ScoreBar';
import OptionCard from '../components/OptionCard';
import DropSlot from '../components/DropSlot';
import ExportModal from '../components/ExportModal';

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export default function Calculator() {
  const { companySlug, sdrToken } = useParams<{ companySlug: string; sdrToken: string }>();

  // Require 8px movement before starting a drag so clicks still fire onClick
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
  );

  const [company, setCompany] = useState<Company | null>(DEMO_MODE ? MOCK_COMPANY : null);
  const [sdr, setSDR] = useState<SDR | null>(
    DEMO_MODE ? { id: 'demo', name: 'SDR Demo', token: 'demo', createdAt: new Date() } : null,
  );
  const [loading, setLoading] = useState(!DEMO_MODE);
  const [error, setError] = useState('');

  const [leadName, setLeadName] = useState('');
  const [selections, setSelections] = useState<Selections>({});
  const [activeDrag, setActiveDrag] = useState<{ option: Option; criterionId: string } | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportText, setExportText] = useState('');

  useEffect(() => {
    if (DEMO_MODE) return;
    async function load() {
      try {
        const c = await getCompanyBySlug(companySlug!);
        if (!c) { setError('Empresa não encontrada.'); return; }
        const s = await getSDRByToken(c.id, sdrToken!);
        if (!s) { setError('Link inválido ou expirado.'); return; }
        setCompany(c);
        setSDR(s);
      } catch (e) {
        setError('Erro ao carregar configuração.');
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [companySlug, sdrToken]);

  const result = useMemo(
    () => (company ? computeScore(company.criteria, company.tiers, selections) : null),
    [company, selections],
  );

  const filledCriteria = company
    ? company.criteria.filter((c) => selections[c.id]).length
    : 0;

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current as { optionId: string; criterionId: string };
    const criterion = company?.criteria.find((c) => c.id === data.criterionId);
    const option = criterion?.options.find((o) => o.id === data.optionId);
    if (option && criterion) setActiveDrag({ option, criterionId: data.criterionId });
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDrag(null);
    const { over, active } = event;
    if (!over) return;
    const slotId = over.id as string;
    if (!slotId.startsWith('slot-')) return;
    const criterionId = slotId.replace('slot-', '');
    const data = active.data.current as { optionId: string };
    setSelections((prev) => ({ ...prev, [criterionId]: data.optionId }));
  }

  function handleOptionClick(criterionId: string, optionId: string) {
    setSelections((prev) => ({
      ...prev,
      [criterionId]: prev[criterionId] === optionId ? prev[criterionId] : optionId,
    }));
  }

  function handleClearSlot(criterionId: string) {
    setSelections((prev) => {
      const next = { ...prev };
      delete next[criterionId];
      return next;
    });
  }

  async function handleExport() {
    if (!company || !result || !sdr) return;
    const text = generateExportText({
      companyName: company.name,
      sdrName: sdr.name,
      leadName,
      criteria: company.criteria,
      selections,
      result,
    });
    setExportText(text);
    setShowExport(true);

    if (!DEMO_MODE) {
      setSaving(true);
      try {
        await saveAssessment(company.id, sdr.id, {
          leadName,
          selections,
          totalPoints: result.totalPoints,
          maxPoints: result.maxPoints,
          percent: result.percent,
          tierId: result.tier?.id ?? null,
          disqualified: result.disqualified,
          exportedText: text,
          createdAt: new Date(),
        });
      } catch (e) {
        console.error('Erro ao salvar avaliação:', e);
      } finally {
        setSaving(false);
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !company || !sdr || !result) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <p className="text-slate-500 text-lg">{error || 'Erro ao carregar.'}</p>
        </div>
      </div>
    );
  }

  const sortedCriteria = [...company.criteria].sort((a, b) => a.order - b.order);

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Score Lead</p>
            <h1 className="text-lg font-bold text-slate-800 leading-tight">{company.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500 hidden sm:block">
              {sdr.name}
            </span>
            {!DEMO_MODE && (
              <Link
                to={`/c/${companySlug}/${sdrToken}/historico`}
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors"
              >
                <History size={16} />
                <span className="hidden sm:inline">Histórico</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 pb-24">
        {/* Lead name */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Nome / identificador do lead
          </label>
          <input
            type="text"
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            placeholder="Ex.: Construtora Exemplo Ltda"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Criteria list */}
          <div className="lg:col-span-2 space-y-4">
            {sortedCriteria.map((criterion) => {
              const selectedOptionId = selections[criterion.id];
              const selectedOption = criterion.options.find((o) => o.id === selectedOptionId);
              // Maior pontuação primeiro; red flags sempre por último
              const sortedOptions = [...criterion.options].sort((a, b) => {
                if (a.isKnockout !== b.isKnockout) return a.isKnockout ? 1 : -1;
                if (b.points !== a.points) return b.points - a.points;
                return a.order - b.order;
              });

              return (
                <div
                  key={criterion.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                  <div className="px-4 pt-4 pb-3 border-b border-slate-100">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-slate-800 text-sm">{criterion.label}</h3>
                        {criterion.description && (
                          <p className="text-xs text-slate-400 mt-0.5">{criterion.description}</p>
                        )}
                      </div>
                      <DropSlot
                        criterion={criterion}
                        selectedOption={selectedOption}
                        onClear={() => handleClearSlot(criterion.id)}
                      />
                    </div>
                  </div>

                  <div className="p-3 flex flex-col gap-1.5">
                    {sortedOptions.map((option) => (
                      <OptionCard
                        key={option.id}
                        option={option}
                        criterionId={criterion.id}
                        selected={selectedOptionId === option.id}
                        onSelect={() => handleOptionClick(criterion.id, option.id)}
                        compact
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Score sidebar */}
          <div className="lg:col-span-1">
            <ScoreBar
              result={result}
              totalCriteria={company.criteria.length}
              filledCriteria={filledCriteria}
            />

            {/* Tier reference */}
            <div className="mt-4 bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Faixas
              </p>
              <div className="space-y-2">
                {[...company.tiers]
                  .sort((a, b) => b.min - a.min)
                  .map((tier) => (
                    <div key={tier.id} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: tier.color }}
                      />
                      <span className="text-sm font-medium text-slate-700 flex-1">
                        {tier.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {tier.min}–{tier.max}%
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Floating export button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-100 to-transparent pointer-events-none">
        <div className="max-w-5xl mx-auto flex justify-end pointer-events-auto">
          <button
            onClick={handleExport}
            disabled={filledCriteria === 0 || saving}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm shadow-lg transition-all ${
              filledCriteria === 0 || saving
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : result.disqualified
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : result.tier?.color
                ? 'text-white shadow-xl'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
            style={
              filledCriteria > 0 && !saving && result.tier?.color && !result.disqualified
                ? { backgroundColor: result.tier.color }
                : {}
            }
          >
            <Send size={16} />
            {saving ? 'Salvando...' : 'Exportar resultado'}
            {filledCriteria < company.criteria.length && filledCriteria > 0 && (
              <span className="text-xs opacity-75">(incompleto)</span>
            )}
          </button>
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activeDrag && (
          <div className="bg-white border-2 border-indigo-400 rounded-lg px-3 py-2 shadow-xl text-sm font-medium text-indigo-800 opacity-90">
            {activeDrag.option.label}
          </div>
        )}
      </DragOverlay>

      {/* Export modal */}
      {showExport && (
        <ExportModal text={exportText} onClose={() => setShowExport(false)} />
      )}
    </DndContext>
  );
}
