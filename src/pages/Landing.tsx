import { Link } from 'react-router-dom';
import {
  Target,
  MousePointerClick,
  Gauge,
  ShieldAlert,
  FileText,
  Users,
  ArrowRight,
  Lock,
} from 'lucide-react';

const FEATURES = [
  {
    icon: MousePointerClick,
    title: 'Avaliação em segundos',
    text: 'O SDR arrasta ou clica nas opções de cada critério e vê o score somar em tempo real. Sem planilha, sem conta de cabeça.',
  },
  {
    icon: Gauge,
    title: 'Classificação automática',
    text: 'Quente, morno ou frio — o lead cai na faixa certa pelo percentual atingido, com a ação recomendada na tela.',
  },
  {
    icon: ShieldAlert,
    title: 'Anti-persona embutida',
    text: 'Opções marcadas como red flag desqualificam o lead na hora, independente da pontuação. O ICP vira regra, não opinião.',
  },
  {
    icon: FileText,
    title: 'Exportação instantânea',
    text: 'Resultado formatado em texto puro, pronto para colar no CRM, WhatsApp ou e-mail. Copiar ou baixar em um clique.',
  },
  {
    icon: Users,
    title: 'Um link por vendedor',
    text: 'Cada SDR recebe seu link exclusivo, sem login. O histórico de avaliações fica separado por pessoa.',
  },
  {
    icon: Target,
    title: 'Critérios sob medida',
    text: 'Critérios, pontos e faixas 100% editáveis por empresa. O scoring reflete exatamente o ICP de cada operação.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Target size={18} className="text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">Scorelead</span>
          </div>
          <Link
            to="/login"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <Lock size={14} />
            Área do admin
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(99,102,241,0.12), transparent)',
          }}
        />
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-24 text-center relative">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <Gauge size={12} />
            Qualificação de leads para times de SDR
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold text-slate-900 tracking-tight leading-[1.1] mb-6">
            Seu ICP virou regra.
            <br />
            <span className="text-indigo-600">Cada lead, um score.</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            O Scorelead transforma o perfil de cliente ideal da sua empresa em uma calculadora
            visual que o time comercial opera em segundos — score ao vivo, classificação
            automática e resultado pronto para o CRM.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors shadow-lg shadow-indigo-600/25"
            >
              Acessar painel
              <ArrowRight size={18} />
            </Link>
            <span className="text-sm text-slate-400">
              SDRs acessam pelo link recebido — sem senha.
            </span>
          </div>
        </div>
      </section>

      {/* Score demo strip */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-1">
            <p className="text-indigo-400 text-xs font-bold uppercase tracking-widest mb-2">
              Como funciona
            </p>
            <h2 className="text-white text-2xl font-bold leading-snug">
              Três faixas.
              <br />
              Zero ambiguidade.
            </h2>
          </div>
          <div className="md:col-span-2 space-y-3">
            {[
              { label: 'QUENTE', range: '75–100%', color: '#ef4444', action: 'Agendar reunião com closer' },
              { label: 'MORNO', range: '45–74%', color: '#f97316', action: 'Nutrir e retornar em 15 dias' },
              { label: 'FRIO', range: '0–44%', color: '#3b82f6', action: 'Lista de longo prazo' },
            ].map((t) => (
              <div
                key={t.label}
                className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl px-5 py-4"
              >
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-md text-white flex-shrink-0"
                  style={{ backgroundColor: t.color }}
                >
                  {t.label}
                </span>
                <span className="text-slate-400 text-sm font-mono flex-shrink-0">{t.range}</span>
                <span className="text-slate-300 text-sm truncate">{t.action}</span>
              </div>
            ))}
            <div className="flex items-center gap-4 bg-red-500/10 border border-red-500/30 rounded-xl px-5 py-4">
              <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-red-600 text-white flex-shrink-0">
                DESQUALIFICADO
              </span>
              <span className="text-slate-300 text-sm">
                Red flag selecionado? O lead sai do funil — independente do score.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="border border-slate-100 rounded-2xl p-6 hover:border-indigo-100 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-4">
                <f.icon size={20} className="text-indigo-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <Target size={14} />
            <span>Scorelead</span>
          </div>
          <Link to="/login" className="hover:text-indigo-600 transition-colors">
            Painel administrativo
          </Link>
        </div>
      </footer>
    </div>
  );
}
