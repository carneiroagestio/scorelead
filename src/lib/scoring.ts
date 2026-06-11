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

  // Sem alinhamento por colunas: o texto vai para CRM/WhatsApp/e-mail,
  // onde fontes proporcionais quebram qualquer padding.
  const lines: string[] = [
    `SCORE LEAD — ${companyName}`,
    '',
    `Lead: ${leadName || '(não informado)'}`,
    `SDR: ${sdrName}`,
    `Data: ${date} ${time}`,
    '',
    'RESULTADO',
  ];

  if (result.disqualified) {
    lines.push('Classificação: DESQUALIFICADO');
    if (result.knockoutOptionLabel) {
      lines.push(`Motivo: ${result.knockoutOptionLabel} (red flag)`);
    }
  } else if (result.tier) {
    lines.push(`Classificação: ${result.tier.label.toUpperCase()}`);
  } else {
    lines.push('Classificação: (sem faixa definida para este percentual)');
  }

  lines.push(`Pontuação: ${result.totalPoints}/${result.maxPoints} (${result.percent}%)`);

  if (!result.disqualified && result.tier?.action) {
    lines.push(`Ação recomendada: ${result.tier.action}`);
  }

  const sortedCriteria = [...criteria].sort((a, b) => a.order - b.order);
  const filled = sortedCriteria.filter((c) => selections[c.id]).length;
  if (filled < sortedCriteria.length) {
    lines.push(`Atenção: avaliação incompleta (${filled}/${sortedCriteria.length} critérios)`);
  }

  lines.push('', 'CRITÉRIOS');

  for (const criterion of sortedCriteria) {
    const selectedId = selections[criterion.id];
    const option = criterion.options.find((o) => o.id === selectedId);
    if (option) {
      const sign = option.points >= 0 ? '+' : '';
      const flag = option.isKnockout ? ' — RED FLAG' : '';
      lines.push(`• ${criterion.label}: ${option.label} (${sign}${option.points})${flag}`);
    } else {
      lines.push(`• ${criterion.label}: (não preenchido)`);
    }
  }

  return lines.join('\n');
}
