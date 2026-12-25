import { ShareButton } from './components/ShareButton';
import { Footer } from './components/Footer';
import { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Dna,
  Droplet,
  HeartPulse,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import StepHeader from './components/StepHeader.jsx';
import ResultCard from './components/ResultCard.jsx';
import {
  ADDITIONAL_RISK_FACTORS,
  AUTO_HIGH_RISK_CRITERIA,
} from './data/protocolContent.js';
import { AGE_RANGE_SELECTOR } from './data/cvdTableData.js';
import {
  classifyAgeBand,
  classifyCholesterol,
  classifySBP,
  evaluateCardiovascularRisk,
} from './utils/cvdCalculator.js';

const INITIAL_FORM = {
  autoHighRisk: {
    dcv_confirmada: false,
    hf_ou_ldl190: false,
    dm_maior_40: false,
  },
  sex: '',
  age: '',
  ageRangeKey: '',
  diabetes: '',
  smoking: '',
  sbp: '',
  ct: '',
  hdl: '',
  tg: '',
  riskFactors: {
    hf_prematura: false,
    imc_ca: false,
    has: false,
    hiv_mental_med: false,
    drc_sinais: false,
  },
};

function OptionButton({ active, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`focus-earth min-h-[48px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
        active
          ? 'border-earth-700 bg-earth-700 text-white shadow-xs'
          : 'border-border-subtle bg-surface text-ink hover:border-border-strong hover:bg-surface-muted'
      } ${className}`}
    >
      {children}
    </button>
  );
}

export default function App() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [showLipidExtras, setShowLipidExtras] = useState(false);
  const resultRef = useRef(null);

  const result = useMemo(() => evaluateCardiovascularRisk(form), [form]);

  const hasAutoHighRisk = Object.values(form.autoHighRisk).some(Boolean);
  const activeRiskFactorsCount = Object.values(form.riskFactors).filter(Boolean).length;
  const currentAgeBand = form.age ? classifyAgeBand(form.age) : form.ageRangeKey || null;
  const currentSbpBand = classifySBP(form.sbp);
  const currentCtBand = classifyCholesterol(form.ct);

  const toggleAutoCriterion = (id) => {
    setForm((prev) => {
      const nextValue = !prev.autoHighRisk[id];
      const nextAuto = { ...prev.autoHighRisk, [id]: nextValue };
      // Em mobile, rola suavemente até o resultado se ativar um critério automático
      if (nextValue && window.innerWidth < 1024) {
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
      return { ...prev, autoHighRisk: nextAuto };
    });
  };

  const toggleRiskFactor = (id) => {
    setForm((prev) => ({
      ...prev,
      riskFactors: {
        ...prev.riskFactors,
        [id]: !prev.riskFactors[id],
      },
    }));
  };

  const handleAgeInput = (value) => {
    const clean = value === '' ? '' : value.replace(/[^\d]/g, '').slice(0, 3);
    setForm((prev) => ({
      ...prev,
      age: clean,
      ageRangeKey: clean ? classifyAgeBand(clean) || '' : '',
    }));
  };

  const handleAgeBandSelect = (band) => {
    setForm((prev) => ({
      ...prev,
      age: '',
      ageRangeKey: prev.ageRangeKey === band.key ? '' : band.key,
    }));
  };

  const handleNumericField = (field, value) => {
    const clean = value === '' ? '' : value.replace(/[^\d]/g, '').slice(0, 4);
    setForm((prev) => ({ ...prev, [field]: clean }));
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setShowLipidExtras(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const autoCriteriaIcons = {
    dcv_confirmada: HeartPulse,
    hf_ou_ldl190: Dna,
    dm_maior_40: Droplet,
  };

  return (
    <div className="min-h-screen text-ink">
      {/* Cabeçalho compacto em gradiente teal/azul */}
      <header className="no-print sticky top-0 z-20 bg-gradient-to-r from-[#3CB3B6] via-[#2C8DB0] to-[#1B6FAF] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/20 text-white backdrop-blur-xs">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold leading-tight text-white sm:text-xl">
                Calculadora de Risco Cardiovascular
              </h1>
              <p className="truncate text-xs text-white/85">
                PACK Brasil Adulto 2025 · Atenção Primária à Saúde
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="focus-earth inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/25 bg-[#009EAA] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#008995]"
            title="Limpar formulário e iniciar novo paciente"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Novo Paciente</span>
          </button>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Coluna do Formulário Guiado */}
          <div className="space-y-5 lg:col-span-7">
            {/* ETAPA 1 — Critérios de Alto Risco Automático */}
            <section className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6">
              <StepHeader
                number="1"
                variant="alert"
                title="Critérios de Alto Risco Automático"
                subtitle="Triagem rápida: se qualquer item for verdadeiro, o app pula a tabela e exibe as condutas de alto RCV."
                badge="Atenção"
              />

              <div className="space-y-2.5">
                {AUTO_HIGH_RISK_CRITERIA.map((item) => {
                  const checked = form.autoHighRisk[item.id];
                  const Icon = autoCriteriaIcons[item.id] || HeartPulse;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleAutoCriterion(item.id)}
                      aria-pressed={checked}
                      className={`focus-earth flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        checked
                          ? 'border-[#B8D9BA] bg-[#EDF4ED]'
                          : 'border-border-subtle bg-white hover:border-border-strong hover:bg-surface-muted/70'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                          checked
                            ? 'border-[#34A853] bg-[#D9F2DE] text-[#237A3F]'
                            : 'border-[#C5D8E5] bg-[#F4F9FC] text-[#2C8DB0]'
                        }`}
                      >
                        {checked ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-sm font-semibold leading-snug ${
                            checked ? 'text-[#1E3A2A]' : 'text-ink'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">
                          {item.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {hasAutoHighRisk && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E6B4B4] bg-[#FDF1F1] px-3.5 py-2.5 text-xs font-medium text-[#7A1616]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    Critério automático marcado: não é necessário preencher a tabela. Veja o resultado e a conduta no cartão.
                  </span>
                </div>
              )}
            </section>

            {/* ETAPA 2 — Dados para o Cálculo na Tabela */}
            {!hasAutoHighRisk && (
              <section className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6">
                <StepHeader
                  number="2"
                  variant="data"
                  icon={<BarChart3 className="h-4 w-4" />}
                  title="Dados para o Cálculo na Tabela"
                  subtitle="Preencha os parâmetros abaixo para estimar o risco cardiovascular em 10 anos."
                  badge="Pág. 135"
                />

                <div className="space-y-5">
                  {/* Sexo biológico */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                      Sexo biológico
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <OptionButton
                        active={form.sex === 'homem'}
                        onClick={() => setForm((p) => ({ ...p, sex: 'homem' }))}
                      >
                        Homem
                      </OptionButton>
                      <OptionButton
                        active={form.sex === 'mulher'}
                        onClick={() => setForm((p) => ({ ...p, sex: 'mulher' }))}
                      >
                        Mulher
                      </OptionButton>
                    </div>
                  </div>

                  {/* Idade */}
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="age-input"
                        className="text-xs font-semibold uppercase tracking-wide text-ink-secondary"
                      >
                        Idade (anos)
                      </label>
                      {currentAgeBand && (
                        <span className="rounded-full bg-earth-100 px-2.5 py-0.5 text-xs font-semibold text-earth-800">
                          Faixa: {currentAgeBand.replace('>=', '≥').replace('-', '–')} anos
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        id="age-input"
                        type="number"
                        inputMode="numeric"
                        placeholder="Ex.: 54"
                        value={form.age}
                        onChange={(e) => handleAgeInput(e.target.value)}
                        className="focus-earth h-12 w-full rounded-xl border border-border-strong bg-surface px-4 text-base font-semibold text-ink placeholder:font-normal placeholder:text-ink-muted"
                      />
                    </div>

                    <p className="mt-2.5 mb-1.5 text-[11px] font-medium text-ink-muted">
                      Ou selecione diretamente a faixa etária:
                    </p>
                    <div className="grid grid-cols-5 gap-1.5">
                      {AGE_RANGE_SELECTOR.map((band) => {
                        const active = !form.age && form.ageRangeKey === band.key;
                        return (
                          <button
                            key={band.key}
                            type="button"
                            onClick={() => handleAgeBandSelect(band)}
                            aria-pressed={active}
                            className={`focus-earth min-h-[40px] rounded-lg border px-1.5 py-1.5 text-xs font-semibold transition ${
                              active
                                ? 'border-earth-700 bg-earth-700 text-white'
                                : 'border-border-subtle bg-earth-50 text-ink-secondary hover:border-border-strong hover:text-ink'
                            }`}
                          >
                            {band.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Diabetes & Tabagismo */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                        Diabetes
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <OptionButton
                          active={form.diabetes === 'nao'}
                          onClick={() => setForm((p) => ({ ...p, diabetes: 'nao' }))}
                        >
                          Não
                        </OptionButton>
                        <OptionButton
                          active={form.diabetes === 'sim'}
                          onClick={() => setForm((p) => ({ ...p, diabetes: 'sim' }))}
                        >
                          Sim
                        </OptionButton>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                        Tabagismo <span className="font-normal normal-case text-ink-muted">(atual ou &lt; 1 ano)</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <OptionButton
                          active={form.smoking === 'nao'}
                          onClick={() => setForm((p) => ({ ...p, smoking: 'nao' }))}
                        >
                          Não
                        </OptionButton>
                        <OptionButton
                          active={form.smoking === 'sim'}
                          onClick={() => setForm((p) => ({ ...p, smoking: 'sim' }))}
                        >
                          Sim
                        </OptionButton>
                      </div>
                    </div>
                  </div>

                  {/* PAS e Colesterol Total */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <label
                          htmlFor="sbp-input"
                          className="text-xs font-semibold uppercase tracking-wide text-ink-secondary"
                        >
                          PAS (mmHg)
                        </label>
                        {currentSbpBand && (
                          <span className="rounded-full bg-earth-100 px-2 py-0.5 text-[11px] font-semibold text-earth-800">
                            {currentSbpBand.shortLabel}
                          </span>
                        )}
                      </div>
                      <input
                        id="sbp-input"
                        type="number"
                        inputMode="numeric"
                        placeholder="Ex.: 138"
                        value={form.sbp}
                        onChange={(e) => handleNumericField('sbp', e.target.value)}
                        className="focus-earth h-12 w-full rounded-xl border border-border-strong bg-surface px-4 text-base font-semibold text-ink placeholder:font-normal placeholder:text-ink-muted"
                      />
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <label
                          htmlFor="ct-input"
                          className="text-xs font-semibold uppercase tracking-wide text-ink-secondary"
                        >
                          Colesterol Total (mg/dL)
                        </label>
                        {currentCtBand && (
                          <span className="rounded-full bg-earth-100 px-2 py-0.5 text-[11px] font-semibold text-earth-800">
                            {currentCtBand.shortLabel}
                          </span>
                        )}
                      </div>
                      <input
                        id="ct-input"
                        type="number"
                        inputMode="numeric"
                        placeholder="Ex.: 210"
                        value={form.ct}
                        onChange={(e) => handleNumericField('ct', e.target.value)}
                        className="focus-earth h-12 w-full rounded-xl border border-border-strong bg-surface px-4 text-base font-semibold text-ink placeholder:font-normal placeholder:text-ink-muted"
                      />
                    </div>
                  </div>

                  {/* Opcionais: HDL e TG para cálculo de LDL e não-HDLc */}
                  <div className="rounded-xl border border-border-subtle bg-earth-50/70">
                    <button
                      type="button"
                      onClick={() => setShowLipidExtras((v) => !v)}
                      aria-expanded={showLipidExtras}
                      className="focus-earth flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        HDL e Triglicerídeos{' '}
                        <span className="font-normal text-ink-muted">
                          (opcional · calcula LDL e não-HDLc)
                        </span>
                      </span>
                      {showLipidExtras ? (
                        <ChevronUp className="h-4 w-4 text-ink-secondary" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-ink-secondary" />
                      )}
                    </button>

                    {showLipidExtras && (
                      <div className="grid grid-cols-1 gap-3 border-t border-border-subtle px-4 py-3.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="hdl-input"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
                          >
                            HDL (mg/dL)
                          </label>
                          <input
                            id="hdl-input"
                            type="number"
                            inputMode="numeric"
                            placeholder="Ex.: 48"
                            value={form.hdl}
                            onChange={(e) => handleNumericField('hdl', e.target.value)}
                            className="focus-earth h-12 w-full rounded-xl border border-border-strong bg-surface px-4 text-base font-semibold text-ink placeholder:font-normal placeholder:text-ink-muted"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="tg-input"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-secondary"
                          >
                            Triglicerídeos (mg/dL)
                          </label>
                          <input
                            id="tg-input"
                            type="number"
                            inputMode="numeric"
                            placeholder="Ex.: 140"
                            value={form.tg}
                            onChange={(e) => handleNumericField('tg', e.target.value)}
                            className="focus-earth h-12 w-full rounded-xl border border-border-strong bg-surface px-4 text-base font-semibold text-ink placeholder:font-normal placeholder:text-ink-muted"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ETAPA 3 — Fatores de RCV Adicionais (Opcional) */}
            <section className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6">
              <StepHeader
                number="3"
                title="Fatores de RCV Adicionais"
                subtitle="Opcional — essencial para pacientes de 30–39 anos e para quem tem RCV < 10%."
                badge={
                  activeRiskFactorsCount > 0
                    ? `${activeRiskFactorsCount} marcado${activeRiskFactorsCount > 1 ? 's' : ''}`
                    : 'Opcional'
                }
              />

              <div className="space-y-2">
                {ADDITIONAL_RISK_FACTORS.map((factor) => {
                  const checked = form.riskFactors[factor.id];
                  return (
                    <button
                      key={factor.id}
                      type="button"
                      onClick={() => toggleRiskFactor(factor.id)}
                      aria-pressed={checked}
                      className={`focus-earth flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        checked
                          ? 'border-earth-700 bg-earth-100/80'
                          : 'border-border-subtle bg-earth-50/40 hover:border-border-strong hover:bg-surface-muted/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          checked
                            ? 'border-earth-700 bg-earth-700 text-white'
                            : 'border-border-strong bg-surface'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold leading-snug text-ink">
                          {factor.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">
                          {factor.detail}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Coluna do Cartão de Resultado (sticky no desktop) */}
       <div ref={resultRef} className="lg:sticky lg:top-20 lg:col-span-5">
         <ResultCard form={form} result={result} onReset={handleReset} />
         <ShareButton />
       </div>
        </div>
      </main>

      {/* Rodapé clínico discreto */}
      <footer className="mt-8 border-t border-border-subtle bg-surface-muted/50">
        <div className="mx-auto max-w-6xl px-4 py-4 text-center text-xs leading-relaxed text-ink-muted sm:px-6">
          Baseado no protocolo <strong>PACK Brasil Adulto 2025</strong> (páginas 134, 135 e 136) e nas tabelas{' '}
          <strong>WHO CVD Risk Charts 2019</strong> (Região América Latina Tropical / Brasil). Ferramenta de apoio à decisão clínica — não substitui o julgamento profissional individualizado.
        </div>
      </footer>

      <Footer />
    </div>
  );
}
