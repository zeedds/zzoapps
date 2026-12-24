import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ClipboardCopy,
  ExternalLink,
  HeartPulse,
  Info,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { SAFETY_BADGES } from '../data/protocolContent.js';
import { buildClinicalSummary } from '../utils/cvdCalculator.js';

function LipidAlerts({ alerts }) {
  if (!alerts || alerts.length === 0) return null;
  return (
    <div className="space-y-2">
      {alerts.map((alert) => {
        const isDanger = alert.severity === 'danger';
        return (
          <div
            key={alert.id}
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${
              isDanger
                ? 'border-[#E6B4B4] bg-[#FDF1F1] text-[#7A1E1E]'
                : 'border-[#E6CFA0] bg-[#FDF8EB] text-[#6B4A09]'
            }`}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold leading-snug">{alert.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed opacity-90">{alert.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LipidSummaryRow({ lipid }) {
  if (lipid.ldl === null && lipid.nonHDL === null && !lipid.ldlBlockedByTG) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className="rounded-xl border border-border-subtle bg-surface-muted/70 px-3 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
          LDL calculado
        </p>
        <p className="mt-0.5 text-base font-bold text-ink">
          {lipid.ldlBlockedByTG ? (
            <span className="text-xs font-semibold text-[#8A4A00]">Dosar direto</span>
          ) : lipid.ldl !== null ? (
            <>
              {lipid.ldl} <span className="text-xs font-normal text-ink-secondary">mg/dL</span>
            </>
          ) : (
            <span className="text-xs font-normal text-ink-muted">—</span>
          )}
        </p>
      </div>
      <div className="rounded-xl border border-border-subtle bg-surface-muted/70 px-3 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
          não-HDLc
        </p>
        <p className="mt-0.5 text-base font-bold text-ink">
          {lipid.nonHDL !== null ? (
            <>
              {lipid.nonHDL} <span className="text-xs font-normal text-ink-secondary">mg/dL</span>
            </>
          ) : (
            <span className="text-xs font-normal text-ink-muted">—</span>
          )}
        </p>
      </div>
    </div>
  );
}

export default function ResultCard({ form, result, onReset }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = buildClinicalSummary(form, result);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  // Estado inicial / incompleto
  if (result.status === 'incomplete') {
    const missingText =
      result.missing && result.missing.length > 0
        ? `Preencha: ${result.missing.join(', ')}.`
        : 'Preencha os dados do paciente ao lado para calcular automaticamente.';

    return (
      <section
        aria-live="polite"
        className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center gap-3 text-earth-700">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-earth-100">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-ink">
              Resultado em tempo real
            </h3>
            <p className="text-xs text-ink-muted">PACK Brasil Adulto 2025 · págs. 134–136</p>
          </div>
        </div>

        <p className="mt-4 rounded-xl bg-surface-muted px-4 py-3 text-sm leading-relaxed text-ink-secondary">
          {missingText}
        </p>

        <div className="mt-4 space-y-3">
          <LipidSummaryRow lipid={result.lipid} />
          <LipidAlerts alerts={result.lipid.alerts} />
        </div>

        {/* Legenda compacta fiel à pág. 135 */}
        <div className="mt-5 border-t border-border-subtle pt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            Faixas de RCV em 10 anos (pág. 135)
          </p>
          <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-semibold">
            <div className="rounded-lg bg-[#6F9E3C] py-1.5 text-white">&lt; 5%</div>
            <div className="rounded-lg bg-[#D9A008] py-1.5 text-white">5–9%</div>
            <div className="rounded-lg bg-[#D96B14] py-1.5 text-white">10–19%</div>
            <div className="rounded-lg bg-[#C62828] py-1.5 text-white">20–29%</div>
            <div className="rounded-lg bg-[#7A1228] py-1.5 text-white">≥ 30%</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="focus-earth mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-3 text-sm font-medium text-ink transition hover:bg-surface-muted"
        >
          <RotateCcw className="h-4 w-4" />
          Limpar / Novo Paciente
        </button>
      </section>
    );
  }

  // Idade < 30 ou ≥ 75 anos
  if (result.status === 'out_of_range') {
    return (
      <section
        aria-live="polite"
        className="overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-sm"
      >
        <div className="bg-earth-700 px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-earth-100">
            <Info className="h-4 w-4" />
            Regra de Faixa Etária · pág. 134
          </div>
          <h3 className="mt-1 font-display text-xl font-bold leading-tight">
            {result.headline}
          </h3>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <p className="text-sm font-medium leading-relaxed text-ink">
            {result.message}
          </p>

          <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-muted px-4 py-3">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-earth-700" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Quando reavaliar
              </p>
              <p className="text-sm font-semibold text-ink">{result.reassessment}</p>
              <p className="mt-0.5 text-xs text-ink-secondary">{result.reassessmentDetail}</p>
            </div>
          </div>

          <LipidSummaryRow lipid={result.lipid} />
          <LipidAlerts alerts={result.lipid.alerts} />

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={handleCopy}
              className="focus-earth flex flex-1 items-center justify-center gap-2 rounded-xl bg-earth-700 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-earth-800"
            >
              {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
              {copied ? 'Resumo copiado!' : 'Copiar resumo para prontuário'}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="focus-earth flex items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-3.5 text-sm font-medium text-ink transition hover:bg-surface-muted"
            >
              <RotateCcw className="h-4 w-4" />
              Novo Paciente
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Idade 30–39 anos (Framingham 30 anos se ≥ 1 fator)
  if (result.status === 'framingham_30y') {
    const needsFramingham = result.hasAdditionalFactors;
    return (
      <section
        aria-live="polite"
        className="overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-sm"
      >
        <div
          className={`px-5 py-4 text-white sm:px-6 ${
            needsFramingham ? 'bg-[#B55F16]' : 'bg-[#6F9E3C]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-white/90">
            <Info className="h-4 w-4" />
            Faixa 30–39 anos · pág. 134
          </div>
          <h3 className="mt-1 font-display text-xl font-bold leading-tight">
            {result.headline}
          </h3>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-ink">{result.message}</p>

          {needsFramingham && (
            <a
              href={result.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-earth flex w-full items-center justify-center gap-2 rounded-xl bg-[#B55F16] px-4 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#994F11]"
            >
              Abrir Calculadora Framingham 30 anos
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          )}

          <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-muted px-4 py-3">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-earth-700" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Quando reavaliar
              </p>
              <p className="text-sm font-semibold text-ink">{result.reassessment}</p>
              <p className="mt-0.5 text-xs text-ink-secondary">{result.reassessmentDetail}</p>
            </div>
          </div>

          <LipidSummaryRow lipid={result.lipid} />
          <LipidAlerts alerts={result.lipid.alerts} />

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={handleCopy}
              className="focus-earth flex flex-1 items-center justify-center gap-2 rounded-xl bg-earth-700 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-earth-800"
            >
              {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
              {copied ? 'Resumo copiado!' : 'Copiar resumo para prontuário'}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="focus-earth flex items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-3.5 text-sm font-medium text-ink transition hover:bg-surface-muted"
            >
              <RotateCcw className="h-4 w-4" />
              Novo Paciente
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Resultado calculado (tabela pág. 135) ou Alto RCV Automático (pág. 134)
  const { tier } = result;
  const isHighOrSecondary =
    result.conductType === 'secondary' || result.conductType === 'primary_high';

  return (
    <section
      aria-live="polite"
      className="overflow-hidden rounded-2xl border-2 bg-surface shadow-sm transition-colors"
      style={{ borderColor: tier.border }}
    >
      {/* Cabeçalho com código de cores fiel à tabela da pág. 135 */}
      <div
        className="px-5 py-5 sm:px-6"
        style={{ backgroundColor: tier.headerBg, color: tier.headerText }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-90">
              {result.status === 'auto_high_risk'
                ? 'Triagem Rápida · Pág. 134'
                : 'RCV em 10 anos · WHO 2019'}
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-[26px]">
              {result.headline}
            </h3>
            <p className="mt-1 text-xs leading-snug opacity-90">{result.subtitle}</p>
          </div>

          <div className="shrink-0 rounded-2xl bg-black/15 px-3.5 py-2 text-center backdrop-blur-xs">
            <span className="block font-display text-2xl font-bold leading-none sm:text-3xl">
              {result.status === 'auto_high_risk' ? '≥20%' : result.displayPercent}
            </span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-wide opacity-90">
              10 anos
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {/* Critérios automáticos sinalizados (quando houver) */}
        {result.activeAutoCriteria?.length > 0 && (
          <div className="rounded-xl border border-[#E6B4B4] bg-[#FDF1F1] px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7A1E1E]">
              Critério(s) de alto RCV identificado(s)
            </p>
            <ul className="mt-1 space-y-0.5 text-xs font-medium text-[#5C1313]">
              {result.activeAutoCriteria.map((c) => (
                <li key={c.id}>• {c.shortLabel}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Explicação em linguagem simples para o paciente (pág. 134 Passo 4) */}
        <div
          className="rounded-xl border px-4 py-3"
          style={{ backgroundColor: tier.softBg, borderColor: tier.border }}
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: tier.text }}
          >
            Como explicar ao paciente
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-ink">
            “{result.patientExplanation}”
          </p>
        </div>

        {/* Quando reavaliar */}
        <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-muted px-4 py-3">
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-earth-700" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Quando reavaliar o RCV
            </p>
            <p className="text-base font-bold text-ink">{result.reassessment}</p>
            <p className="text-xs leading-snug text-ink-secondary">
              {result.reassessmentDetail}
            </p>
          </div>
        </div>

        {/* Conduta terapêutica resumida (pág. 136) */}
        <div className="rounded-xl border border-border-subtle bg-earth-50 p-4">
          <div className="flex items-center gap-2 text-earth-800">
            <Stethoscope className="h-4 w-4 shrink-0" />
            <h4 className="text-xs font-bold uppercase tracking-wide">
              Conduta Clínica Resumida (pág. 136)
            </h4>
          </div>

          {result.conductType === 'secondary' && (
            <ul className="mt-2.5 space-y-2 text-sm leading-snug text-ink">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span>
                  <strong>Sinvastatina 40 mg/noite</strong> +{' '}
                  <strong>AAS 100 mg/dia com comida</strong> (ou{' '}
                  <strong>clopidogrel 75 mg/dia</strong> se alergia ao AAS).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span>
                  <strong>Meta lipídica:</strong> LDL ≤ 77 mg/dL ou não-HDLc ≤ 100 mg/dL.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span className="text-xs text-ink-secondary">
                  Cuidado com AAS se dispepsia, idade &gt; 65 anos ou uso de AINEs, corticoide ou varfarina. Se não atingir meta em 3 meses com boa adesão, trocar por atorvastatina 40 mg (ou discutir 80 mg).
                </span>
              </li>
            </ul>
          )}

          {result.conductType === 'primary_high' && (
            <ul className="mt-2.5 space-y-2 text-sm leading-snug text-ink">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span>
                  <strong>Decisão compartilhada</strong> para iniciar{' '}
                  <strong>sinvastatina 40 mg/noite</strong> (considerar preferências, benefícios, efeitos adversos e risco).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span>
                  <strong>Meta lipídica:</strong> reduzir não-HDLc basal em &gt; 40%.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span className="text-xs text-ink-secondary">
                  Aconselhar alimentação saudável, atividade física (≥ 30 min, ≥ 5 dias/sem), cessação do tabagismo, controle de peso e álcool.
                </span>
              </li>
            </ul>
          )}

          {result.conductType === 'moderate' && (
            <ul className="mt-2.5 space-y-1.5 text-sm leading-snug text-ink">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span>Abordar <strong>1 fator modificável por vez</strong> e pactuar metas razoáveis.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-700" />
                <span>Atividade física moderada ≥ 30 min/dia (≥ 5 dias/sem), alimentação saudável, cessação do tabagismo e controle de peso/estresse.</span>
              </li>
            </ul>
          )}

          {result.conductType === 'low' && (
            <p className="mt-2 text-sm leading-relaxed text-ink">
              {result.hasAdditionalFactors
                ? 'Apesar do RCV < 10%, há fator(es) adicional(is): oriente estilo de vida saudável, maneje os fatores modificáveis (pág. 136) e reavalie em 1 ano.'
                : 'Manter estilo de vida saudável e orientar retorno para nova avaliação de RCV em 5 anos.'}
            </p>
          )}
        </div>

        {/* Lembretes de segurança em badges compactas (pág. 136) */}
        {isHighOrSecondary && (
          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              <ShieldAlert className="h-3.5 w-3.5" />
              Lembretes de segurança
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SAFETY_BADGES.map((badge) => {
                const styleMap = {
                  warning: 'border-[#E6CFA0] bg-[#FDF6E3] text-[#6B4A09]',
                  danger: 'border-[#E6B4B4] bg-[#FDF1F1] text-[#7A1E1E]',
                  neutral: 'border-border-subtle bg-surface-muted text-ink-secondary',
                };
                return (
                  <span
                    key={badge.id}
                    className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-[11px] font-medium leading-tight ${styleMap[badge.tone]}`}
                  >
                    {badge.label}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Perfil lipídico calculado e alertas */}
        <LipidSummaryRow lipid={result.lipid} />
        <LipidAlerts alerts={result.lipid.alerts} />

        {/* Ações */}
        <div className="no-print flex flex-col gap-2.5 border-t border-border-subtle pt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="focus-earth flex w-full items-center justify-center gap-2 rounded-xl bg-earth-700 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-earth-800 active:scale-[0.99]"
          >
            {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
            {copied ? 'Resumo copiado para o prontuário!' : 'Copiar resumo para prontuário'}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="focus-earth flex w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-3 text-sm font-medium text-ink transition hover:bg-surface-muted"
          >
            <RotateCcw className="h-4 w-4" />
            Limpar / Novo Paciente
          </button>
        </div>
      </div>
    </section>
  );
}
