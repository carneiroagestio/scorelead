import { nanoid } from 'nanoid';
import type { Company } from '../types';

export const MOCK_COMPANY: Company = {
  id: 'mock',
  name: 'Grupo H',
  slug: 'grupo-h',
  adminToken: 'mock-admin-token',
  tierMode: 'percent',
  createdAt: new Date(),
  criteria: [
    {
      id: 'vol-vendas',
      label: 'Volume de vendas',
      description: 'Faturamento mensal estimado da empresa',
      order: 0,
      options: [
        { id: nanoid(), label: 'R$100k+', points: 30, isKnockout: false, order: 0 },
        { id: nanoid(), label: 'R$50k–100k', points: 15, isKnockout: false, order: 1 },
        { id: nanoid(), label: 'Abaixo de R$50k', points: 0, isKnockout: false, order: 2 },
      ],
    },
    {
      id: 'setor',
      label: 'Setor',
      description: 'Segmento de mercado da empresa',
      order: 1,
      options: [
        { id: nanoid(), label: 'SaaS / Tecnologia', points: 20, isKnockout: false, order: 0 },
        { id: nanoid(), label: 'Serviços B2B', points: 15, isKnockout: false, order: 1 },
        { id: nanoid(), label: 'Varejo', points: 5, isKnockout: false, order: 2 },
        { id: nanoid(), label: 'Setor público', points: 0, isKnockout: true, order: 3 },
      ],
    },
    {
      id: 'time-comercial',
      label: 'Tamanho do time comercial',
      description: 'Número de pessoas no time de vendas',
      order: 2,
      options: [
        { id: nanoid(), label: '5–50 pessoas', points: 15, isKnockout: false, order: 0 },
        { id: nanoid(), label: '1–4 pessoas', points: 8, isKnockout: false, order: 1 },
        { id: nanoid(), label: '50+ pessoas', points: 5, isKnockout: false, order: 2 },
        { id: nanoid(), label: 'Sem time definido', points: 0, isKnockout: false, order: 3 },
      ],
    },
    {
      id: 'possui-crm',
      label: 'Possui CRM',
      description: 'Se a empresa já utiliza algum CRM',
      order: 3,
      options: [
        { id: nanoid(), label: 'Sim', points: 10, isKnockout: false, order: 0 },
        { id: nanoid(), label: 'Não, mas quer', points: 5, isKnockout: false, order: 1 },
        { id: nanoid(), label: 'Não', points: 0, isKnockout: false, order: 2 },
      ],
    },
  ],
  tiers: [
    {
      id: 't-quente',
      label: 'Quente',
      min: 75,
      max: 100,
      color: '#ef4444',
      action: 'Agendar reunião com closer imediatamente',
    },
    {
      id: 't-morno',
      label: 'Morno',
      min: 45,
      max: 74,
      color: '#f97316',
      action: 'Nutrir com conteúdo e retornar em 15 dias',
    },
    {
      id: 't-frio',
      label: 'Frio',
      min: 0,
      max: 44,
      color: '#3b82f6',
      action: 'Manter em lista de longo prazo',
    },
  ],
};
