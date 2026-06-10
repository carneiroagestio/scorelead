import type { ScoreResult } from '../types';

interface Props {
  result: ScoreResult;
  totalCriteria: number;
  filledCriteria: number;
}

export default function ScoreBar({ result, totalCriteria, filledCriteria }: Props) {
  const { totalPoints, maxPoints, percent, tier, disqualified } = result;

  const barColor = disqualified
    ? '#dc2626'
    : tier?.color ?? '#94a3b8';

  const progressWidth = `${Math.min(percent, 100)}%`;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sticky top-4">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Score</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-4xl font-bold" style={{ color: barColor }}>
              {disqualified ? '—' : totalPoints}
            </span>
            {!disqualified && (
              <span className="text-slate-400 text-lg">/ {maxPoints}</span>
            )}
          </div>
        </div>

        {disqualified ? (
          <div className="bg-red-100 text-red-700 rounded-xl px-3 py-1.5 text-sm font-bold uppercase tracking-wide">
            Desqualificado
          </div>
        ) : tier ? (
          <div
            className="rounded-xl px-3 py-1.5 text-sm font-bold uppercase tracking-wide text-white"
            style={{ backgroundColor: tier.color }}
          >
            {tier.label}
          </div>
        ) : (
          <div className="bg-slate-100 text-slate-500 rounded-xl px-3 py-1.5 text-sm font-medium">
            Sem faixa
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-3">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: progressWidth, backgroundColor: barColor }}
        />
      </div>

      <div className="flex justify-between text-xs text-slate-400 mb-4">
        <span>0%</span>
        <span className="font-medium text-slate-600">{percent}%</span>
        <span>100%</span>
      </div>

      {/* Knockout warning */}
      {disqualified && result.knockoutOptionLabel && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <p className="text-xs font-semibold text-red-700 mb-0.5">Red flag detectado</p>
          <p className="text-xs text-red-600">{result.knockoutOptionLabel}</p>
        </div>
      )}

      {/* Recommended action */}
      {!disqualified && tier?.action && (
        <div className="bg-slate-50 rounded-lg p-3 mb-4">
          <p className="text-xs font-semibold text-slate-500 mb-0.5">Ação recomendada</p>
          <p className="text-xs text-slate-700">{tier.action}</p>
        </div>
      )}

      {/* Progress indicator */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <div className="flex gap-1">
          {Array.from({ length: totalCriteria }).map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full transition-colors"
              style={{ backgroundColor: i < filledCriteria ? barColor : '#e2e8f0' }}
            />
          ))}
        </div>
        <span>{filledCriteria}/{totalCriteria} critérios</span>
      </div>
    </div>
  );
}
