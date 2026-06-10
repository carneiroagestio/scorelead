import type { Criterion, Tier, Selections, ScoreResult } from '../types';

export function computeScore(
  criteria: Criterion[],
  tiers: Tier[],
  selections: Selections,
): ScoreResult {
  let totalPoints = 0;
  let maxPoints = 0;
  let disqualified = false;
  let knockoutOptionLabel: string | undefined;

  for (const criterion of criteria) {
    const maxOption = criterion.options.reduce(
      (max, opt) => (opt.points > max ? opt.points : max),
      0,
    );
    maxPoints += maxOption;

    const selectedOptionId = selections[criterion.id];
    if (selectedOptionId) {
      const option = criterion.options.find((o) => o.id === selectedOptionId);
      if (option) {
        totalPoints += option.points;
        if (option.isKnockout && !disqualified) {
          disqualified = true;
          knockoutOptionLabel = `${criterion.label}: ${option.label}`;
        }
      }
    }
  }

  const percent = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

  let tier: Tier | null = null;
  if (!disqualified) {
    tier = tiers.find((t) => percent >= t.min && percent <= t.max) ?? null;
  }

  return { totalPoints, maxPoints, percent, tier, disqualified, knockoutOptionLabel };
}

export function generateExportText(params: {
  companyName: string;
  sdrName: string;
  leadName: string;
  criteria: Criterion[];
  selections: Selections;
  result: ScoreResult;
}): string {
  const { companyName, sdrName, leadName, criteria, selections, result } = params;
  const now = new Date();
  const date = now.toLocaleDateString('pt-BR');
  const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const lines: string[] = [
    `SCORE LEAD — ${companyName}`,
    `SDR: ${sdrName}`,
    `Lead: ${leadName || '(não informado)'}`,
    `Data: ${date} ${time}`,
    '',
    'CRITÉRIOS',
  ];

  const maxCriterionLen = Math.max(...criteria.map((c) => c.label.length), 20);
  const maxOptionLen = Math.max(
    ...criteria.map((c) => {
      const sel = selections[c.id];
      const opt = c.options.find((o) => o.id === sel);
      return opt ? opt.label.length : 14;
    }),
    20,
  );

  for (const criterion of criteria) {
    const selectedId = selections[criterion.id];
    const option = criterion.options.find((o) => o.id === selectedId);
    const pad = maxCriterionLen + 2;
    const optPad = maxOptionLen + 2;
    if (option) {
      const criterionPad = criterion.label.padEnd(pad, '.');
      const optionPad = option.label.padEnd(optPad, '.');
      const sign = option.points >= 0 ? '+' : '';
      lines.push(`- ${criterionPad} ${optionPad} ${sign}${option.points}`);
    } else {
      lines.push(`- ${criterion.label.padEnd(pad, '.')} (não preenchido)`);
    }
  }

  lines.push('');
  lines.push(`PONTUAÇÃO: ${result.totalPoints} / ${result.maxPoints}  (${result.percent}%)`);

  if (result.disqualified) {
    lines.push('RESULTADO: DESQUALIFICADO');
    if (result.knockoutOptionLabel) {
      lines.push(`MOTIVO: ${result.knockoutOptionLabel} (red flag)`);
    }
  } else if (result.tier) {
    lines.push(`CLASSIFICAÇÃO: ${result.tier.label.toUpperCase()}`);
    if (result.tier.action) {
      lines.push(`AÇÃO RECOMENDADA: ${result.tier.action}`);
    }
  } else {
    lines.push('CLASSIFICAÇÃO: (sem faixa definida para este percentual)');
  }

  return lines.join('\n');
}
