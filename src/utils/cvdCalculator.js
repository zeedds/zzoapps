import {
  CHOLESTEROL_BANDS,
  CVD_RISK_TABLE,
  SBP_BANDS,
} from '../data/cvdTableData.js';
import {
  ADDITIONAL_RISK_FACTORS,
  AUTO_HIGH_RISK_CRITERIA,
  FRAMINGHAM_30Y_URL,
  RISK_TIERS,
} from '../data/protocolContent.js';

/**
 * Classifica a idade nas faixas do protocolo PACK (pág. 134–135).
 */
export function classifyAgeBand(age) {
  const n = Number(age);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n < 30) return '<30';
  if (n <= 39) return '30-39';
  if (n <= 44) return '40-44';
  if (n <= 49) return '45-49';
  if (n <= 54) return '50-54';
  if (n <= 59) return '55-59';
  if (n <= 64) return '60-64';
  if (n <= 69) return '65-69';
  if (n <= 74) return '70-74';
  return '>=75';
}

/**
 * Classifica a Pressão Arterial Sistólica (PAS em mmHg).
 */
export function classifySBP(sbp) {
  const n = Number(sbp);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n < 120) return SBP_BANDS.find((b) => b.key === '<120');
  if (n <= 139) return SBP_BANDS.find((b) => b.key === '120-139');
  if (n <= 159) return SBP_BANDS.find((b) => b.key === '140-159');
  if (n <= 179) return SBP_BANDS.find((b) => b.key === '160-179');
  return SBP_BANDS.find((b) => b.key === '>=180');
}

/**
 * Classifica o Colesterol Total (CT em mg/dL).
 */
export function classifyCholesterol(ct) {
  const n = Number(ct);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n < 155) return CHOLESTEROL_BANDS[0];
  if (n <= 189) return CHOLESTEROL_BANDS[1];
  if (n <= 229) return CHOLESTEROL_BANDS[2];
  if (n <= 269) return CHOLESTEROL_BANDS[3];
  return CHOLESTEROL_BANDS[4];
}

/**
 * Determina a faixa visual (cor/título) para um valor percentual de RCV.
 */
export function getRiskTier(percent) {
  if (percent < 5) return RISK_TIERS.green;
  if (percent < 10) return RISK_TIERS.yellow;
  if (percent < 20) return RISK_TIERS.orange;
  if (percent < 30) return RISK_TIERS.red;
  return RISK_TIERS.burgundy;
}

/**
 * Calcula perfil lipídico derivado (LDL por Friedewald e não-HDLc) + alertas clínicos (pág. 136).
 */
export function calculateLipidProfile({ ct, hdl, tg }) {
  const ctNum = ct !== '' && ct !== null ? Number(ct) : null;
  const hdlNum = hdl !== '' && hdl !== null ? Number(hdl) : null;
  const tgNum = tg !== '' && tg !== null ? Number(tg) : null;

  const hasValidCT = Number.isFinite(ctNum) && ctNum > 0;
  const hasValidHDL = Number.isFinite(hdlNum) && hdlNum > 0;
  const hasValidTG = Number.isFinite(tgNum) && tgNum >= 0;

  let nonHDL = null;
  if (hasValidCT && hasValidHDL) {
    nonHDL = Math.round((ctNum - hdlNum) * 10) / 10;
  }

  let ldl = null;
  let ldlBlockedByTG = false;
  if (hasValidTG && tgNum > 400) {
    ldlBlockedByTG = true;
  } else if (hasValidCT && hasValidHDL && hasValidTG) {
    ldl = Math.round((ctNum - hdlNum - tgNum / 5) * 10) / 10;
  }

  const alerts = [];

  if (ldlBlockedByTG) {
    alerts.push({
      id: 'tg_gt_400',
      severity: 'warning',
      title: 'TG > 400 mg/dL',
      message: 'Solicitar dosagem direta/não calculada de LDL (fórmula de Friedewald inválida acima de 400 mg/dL).',
    });
  }

  if ((hasValidCT && ctNum > 300) || (ldl !== null && ldl >= 190)) {
    alerts.push({
      id: 'hf_alert',
      severity: 'danger',
      title: hasValidCT && ctNum > 300 && ldl !== null && ldl >= 190
        ? 'CT > 300 e LDL ≥ 190 mg/dL'
        : hasValidCT && ctNum > 300
          ? 'CT > 300 mg/dL'
          : 'LDL ≥ 190 mg/dL',
      message: 'Confirmar com novo exame e solicitar TSH para investigar hipercolesterolemia familiar. Se confirmado, discutir/encaminhar e manejar como alto RCV.',
    });
  }

  if (hasValidTG && tgNum >= 500) {
    alerts.push({
      id: 'tg_ge_500',
      severity: 'danger',
      title: 'TG ≥ 500 mg/dL',
      message: 'Confirmar com novo exame e avaliar/manejar fatores modificáveis (álcool, dieta, glicemia, medicações).',
    });
  }

  return {
    nonHDL,
    ldl,
    ldlBlockedByTG,
    alerts,
  };
}

/**
 * Consulta a matriz de risco em 10 anos da WHO CVD Risk Charts 2019 (PACK pág. 135).
 */
export function lookupTableRisk({ diabetes, sex, smoking, ageBand, sbpBandKey, ctBandIndex }) {
  const diabetesKey = diabetes === 'sim' ? 'comDiabetes' : 'semDiabetes';
  const sexKey = sex === 'homem' ? 'homem' : 'mulher';
  const smokeKey = smoking === 'sim' ? 'fuma' : 'naoFuma';

  const row = CVD_RISK_TABLE[diabetesKey]?.[sexKey]?.[smokeKey]?.[ageBand]?.[sbpBandKey];
  if (!row) return null;
  const value = row[ctBandIndex];
  return typeof value === 'number' ? value : null;
}

/**
 * Gera a avaliação clínica completa, reativa e fiel às páginas 134–136.
 */
export function evaluateCardiovascularRisk(form) {
  const {
    autoHighRisk = {},
    sex,
    age,
    ageRangeKey,
    diabetes,
    smoking,
    sbp,
    ct,
    hdl,
    tg,
    riskFactors = {},
  } = form;

  const lipid = calculateLipidProfile({ ct, hdl, tg });
  const activeAutoCriteria = AUTO_HIGH_RISK_CRITERIA.filter((c) => Boolean(autoHighRisk[c.id]));
  const activeRiskFactors = ADDITIONAL_RISK_FACTORS.filter((f) => Boolean(riskFactors[f.id]));
  const hasAdditionalFactors = activeRiskFactors.length > 0;

  // Etapa 1 — Critérios de Alto Risco Automático (Pág. 134)
  if (activeAutoCriteria.length > 0) {
    const hasConfirmedCVD = Boolean(autoHighRisk.dcv_confirmada);
    return {
      status: 'auto_high_risk',
      tier: RISK_TIERS.red,
      percent: null,
      displayPercent: 'Alto RCV (≥ 20%)',
      headline: hasConfirmedCVD
        ? 'Alto RCV / Prevenção Secundária'
        : 'Alto RCV Automático (Prevenção Primária)',
      subtitle: 'Não é necessário calcular pela tabela (PACK pág. 134).',
      patientExplanation: hasConfirmedCVD
        ? 'Por já ter diagnóstico de doença cardiovascular, o cuidado preventivo intensivo é indicado para reduzir a chance de novo infarto ou AVC.'
        : 'Por apresentar critério automático de alto risco, a chance de um IAM ou AVC nos próximos 10 anos é considerada ≥ 20% (mais de 1 em 5).',
      reassessment: '6 meses',
      reassessmentDetail: 'Alto RCV automático / DCV confirmada: reavaliar a cada 6 meses (PACK pág. 134 e 136).',
      conductType: hasConfirmedCVD ? 'secondary' : 'primary_high',
      activeAutoCriteria,
      activeRiskFactors,
      lipid,
      sbpBand: classifySBP(sbp),
      ctBand: classifyCholesterol(ct),
      ageBand: ageRangeKey || classifyAgeBand(age),
    };
  }

  // Determinação da faixa etária (campo numérico tem prioridade, senão seletor)
  const numericAge = age !== '' && age !== null ? Number(age) : null;
  const ageBand = Number.isFinite(numericAge) && numericAge > 0
    ? classifyAgeBand(numericAge)
    : ageRangeKey || null;

  // Regra implícita de segurança: se DM = Sim e idade > 40 anos no Step 2
  const isDiabetesOver40 =
    diabetes === 'sim' &&
    ((Number.isFinite(numericAge) && numericAge > 40) ||
      (numericAge === null &&
        ['45-49', '50-54', '55-59', '60-64', '65-69', '70-74', '>=75'].includes(ageBand)));

  if (isDiabetesOver40) {
    const autoList = [
      AUTO_HIGH_RISK_CRITERIA.find((c) => c.id === 'dm_maior_40'),
    ].filter(Boolean);
    return {
      status: 'auto_high_risk',
      tier: RISK_TIERS.red,
      percent: null,
      displayPercent: 'Alto RCV (≥ 20%)',
      headline: 'Alto RCV Automático (Diabetes > 40 anos)',
      subtitle: 'Identificado na Etapa 2: DM + idade > 40 anos dispensa cálculo na tabela (PACK pág. 134).',
      patientExplanation: 'Em pessoas com diabetes acima de 40 anos, o risco cardiovascular já é classificado como alto (≥ 20% em 10 anos, mais de 1 em 5).',
      reassessment: '6 meses',
      reassessmentDetail: 'Alto RCV automático: reavaliar a cada 6 meses (PACK pág. 134 e 136).',
      conductType: 'primary_high',
      activeAutoCriteria: autoList,
      activeRiskFactors,
      lipid,
      sbpBand: classifySBP(sbp),
      ctBand: classifyCholesterol(ct),
      ageBand,
    };
  }

  // Se ainda não há idade informada
  if (!ageBand) {
    return {
      status: 'incomplete',
      missing: ['idade'],
      lipid,
      sbpBand: classifySBP(sbp),
      ctBand: classifyCholesterol(ct),
      ageBand: null,
      activeRiskFactors,
    };
  }

  // Regra: idade < 30 ou ≥ 75 anos (PACK pág. 134)
  if (ageBand === '<30' || ageBand === '>=75') {
    const isUnder30 = ageBand === '<30';
    return {
      status: 'out_of_range',
      ageBand,
      headline: isUnder30
        ? 'Idade < 30 anos — tabela não aplicável'
        : 'Idade ≥ 75 anos — tabela não aplicável',
      message: 'Não é necessário calcular o RCV pela tabela. Reavalie em 5 anos (se houver fatores de RCV, maneje conforme pág. 136).',
      reassessment: hasAdditionalFactors ? '5 anos (manejar fatores)' : '5 anos',
      reassessmentDetail: hasAdditionalFactors
        ? 'Reavalie o RCV em 5 anos e maneje os fatores de risco identificados conforme pág. 136.'
        : 'Sem necessidade de cálculo pela tabela. Reavaliar em 5 anos.',
      activeRiskFactors,
      lipid,
      sbpBand: classifySBP(sbp),
      ctBand: classifyCholesterol(ct),
    };
  }

  // Regra: idade 30–39 anos (PACK pág. 134)
  if (ageBand === '30-39') {
    return {
      status: 'framingham_30y',
      ageBand,
      hasAdditionalFactors,
      headline: hasAdditionalFactors
        ? 'Usar Calculadora Framingham (30 anos)'
        : 'Idade 30–39 anos sem fatores de RCV',
      message: hasAdditionalFactors
        ? 'Com ≥ 1 fator de RCV entre 30–39 anos, solicite perfil lipídico e calcule o risco global em 30 anos pela Calculadora Framingham.'
        : 'Não é necessário calcular. Reavalie em 5 anos.',
      externalUrl: FRAMINGHAM_30Y_URL,
      reassessment: hasAdditionalFactors ? 'Definir após Framingham' : '5 anos',
      reassessmentDetail: hasAdditionalFactors
        ? 'Se houver ≥ 1 fator de RCV, avalie o risco global em 30 anos e maneje conforme pág. 136.'
        : 'Sem fatores de risco adicionais: não é necessário calcular. Reavaliar em 5 anos.',
      activeRiskFactors,
      lipid,
      sbpBand: classifySBP(sbp),
      ctBand: classifyCholesterol(ct),
    };
  }

  // Faixa 40–74 anos: verificar campos obrigatórios da tabela (pág. 135)
  const sbpBand = classifySBP(sbp);
  const ctBand = classifyCholesterol(ct);
  const missing = [];
  if (!sex) missing.push('sexo biológico');
  if (!diabetes) missing.push('diabetes');
  if (!smoking) missing.push('tabagismo');
  if (!sbpBand) missing.push('PAS');
  if (!ctBand) missing.push('colesterol total');

  if (missing.length > 0) {
    return {
      status: 'incomplete',
      missing,
      ageBand,
      sbpBand,
      ctBand,
      activeRiskFactors,
      lipid,
    };
  }

  // Consulta na matriz WHO CVD Risk Charts 2019 (PACK pág. 135)
  const percent = lookupTableRisk({
    diabetes,
    sex,
    smoking,
    ageBand,
    sbpBandKey: sbpBand.key,
    ctBandIndex: ctBand.index,
  });

  if (percent === null) {
    return {
      status: 'incomplete',
      missing: ['dados válidos'],
      ageBand,
      sbpBand,
      ctBand,
      activeRiskFactors,
      lipid,
    };
  }

  const tier = getRiskTier(percent);

  // Explicação em linguagem simples para o paciente (PACK pág. 134, Passo 4)
  let patientExplanation = '';
  if (percent < 10) {
    patientExplanation =
      'Sua chance de ter um infarto (IAM) ou derrame (AVC) nos próximos 10 anos é menor que 1 em 10.';
  } else if (percent < 20) {
    patientExplanation =
      'Sua chance de ter um infarto (IAM) ou derrame (AVC) nos próximos 10 anos está entre 1 em 10 e 1 em 5.';
  } else {
    patientExplanation =
      'Sua chance de ter um infarto (IAM) ou derrame (AVC) nos próximos 10 anos é maior que 1 em 5.';
  }

  // Quando reavaliar (PACK pág. 134, Passo 5)
  let reassessment = '';
  let reassessmentDetail = '';
  if (percent < 10 && !hasAdditionalFactors) {
    reassessment = '5 anos';
    reassessmentDetail = 'RCV < 10% sem fatores de risco adicionais: reavaliar em 5 anos.';
  } else if (percent < 10 && hasAdditionalFactors) {
    reassessment = '1 ano';
    reassessmentDetail = 'RCV < 10% com ≥ 1 fator de risco adicional: manejar fatores (pág. 136) e reavaliar em 1 ano.';
  } else if (percent < 20) {
    reassessment = '1 ano';
    reassessmentDetail = 'RCV entre 10% e < 20%: manejar fatores (pág. 136) e reavaliar em 1 ano.';
  } else {
    reassessment = '6 meses';
    reassessmentDetail = 'RCV ≥ 20%: manejar conforme pág. 136 e reavaliar em 6 meses.';
  }

  return {
    status: 'calculated',
    percent,
    displayPercent: `${percent}%`,
    tier,
    headline: tier.label,
    subtitle: `Risco estimado em 10 anos — Faixa ${tier.rangeLabel} (WHO 2019 / PACK pág. 135).`,
    patientExplanation,
    reassessment,
    reassessmentDetail,
    conductType: percent >= 20 ? 'primary_high' : percent >= 10 ? 'moderate' : 'low',
    activeRiskFactors,
    hasAdditionalFactors,
    lipid,
    ageBand,
    sbpBand,
    ctBand,
  };
}

/**
 * Gera texto estruturado e conciso para colar no prontuário eletrônico (e-SUS/PEC).
 */
export function buildClinicalSummary(form, result) {
  const lines = [];
  lines.push('AVALIAÇÃO DE RISCO CARDIOVASCULAR (PACK Brasil Adulto 2025)');

  const sexLabel = form.sex === 'homem' ? 'Masculino' : form.sex === 'mulher' ? 'Feminino' : 'Não informado';
  const ageText = form.age ? `${form.age} anos` : form.ageRangeKey ? `${form.ageRangeKey} anos` : 'Não informada';
  const dmLabel = form.diabetes === 'sim' ? 'Sim' : form.diabetes === 'nao' ? 'Não' : 'Não informado';
  const smokeLabel = form.smoking === 'sim' ? 'Sim (atual ou < 1 ano)' : form.smoking === 'nao' ? 'Não' : 'Não informado';

  if (result.status === 'auto_high_risk') {
    const criteria = result.activeAutoCriteria.map((c) => c.shortLabel).join('; ');
    lines.push(`Dados: Critério(s) de alto RCV automático — ${criteria}.`);
    if (form.age || form.sex) {
      lines.push(`Perfil: Sexo ${sexLabel} | Idade: ${ageText}.`);
    }
    lines.push(`Resultado: ${result.headline} (RCV estimado ≥ 20% em 10 anos — dispensado cálculo em tabela).`);
  } else {
    const pasText = form.sbp ? `${form.sbp} mmHg (${result.sbpBand?.shortLabel || ''})` : 'Não informada';
    const ctText = form.ct ? `${form.ct} mg/dL (${result.ctBand?.shortLabel || ''})` : 'Não informado';
    lines.push(`Dados: Sexo ${sexLabel} | Idade: ${ageText} | DM: ${dmLabel} | Tabagismo: ${smokeLabel}.`);
    lines.push(`Parâmetros: PAS ${pasText} | CT ${ctText}.`);
  }

  if (form.hdl || form.tg || result.lipid.ldl !== null || result.lipid.nonHDL !== null) {
    const lipidParts = [];
    if (form.hdl) lipidParts.push(`HDL ${form.hdl} mg/dL`);
    if (form.tg) lipidParts.push(`TG ${form.tg} mg/dL`);
    if (result.lipid.ldl !== null) lipidParts.push(`LDL calc. ${result.lipid.ldl} mg/dL`);
    if (result.lipid.ldlBlockedByTG) lipidParts.push('LDL não calculado (TG > 400 — solicitar direto)');
    if (result.lipid.nonHDL !== null) lipidParts.push(`não-HDLc ${result.lipid.nonHDL} mg/dL`);
    lines.push(`Perfil lipídico: ${lipidParts.join(' | ')}.`);
  }

  if (result.activeRiskFactors?.length > 0) {
    lines.push(`Fatores adicionais: ${result.activeRiskFactors.map((f) => f.label).join('; ')}.`);
  }

  if (result.status === 'calculated') {
    lines.push(`Resultado: RCV em 10 anos = ${result.percent}% (${result.tier.label}).`);
  } else if (result.status === 'out_of_range' || result.status === 'framingham_30y') {
    lines.push(`Resultado: ${result.headline}. ${result.message}`);
  }

  if (result.reassessment) {
    lines.push(`Reavaliação: ${result.reassessment}.`);
  }

  if (result.conductType === 'secondary') {
    lines.push('Conduta (Prevenção 2ª): Sinvastatina 40 mg/noite + AAS 100 mg/dia com alimentação (ou clopidogrel 75 mg se alergia). Meta: LDL ≤ 77 mg/dL ou não-HDLc ≤ 100 mg/dL.');
  } else if (result.conductType === 'primary_high') {
    lines.push('Conduta (Prevenção 1ª — Alto RCV): Decisão compartilhada para sinvastatina 40 mg/noite. Meta: reduzir não-HDLc basal > 40%.');
  } else if (result.conductType === 'moderate') {
    lines.push('Conduta: Aconselhamento para estilo de vida saudável e manejo dos fatores modificáveis (PACK pág. 136).');
  } else if (result.conductType === 'low') {
    lines.push(
      result.hasAdditionalFactors
        ? 'Conduta: RCV < 10% com fator(es) adicional(is) — orientar estilo de vida e manejar fatores (PACK pág. 136).'
        : 'Conduta: Manter hábitos saudáveis e reavaliar em 5 anos.'
    );
  }

  if (result.lipid.alerts.length > 0) {
    lines.push(`Alertas: ${result.lipid.alerts.map((a) => `${a.title} (${a.message})`).join(' ')}`);
  }

  if (result.conductType === 'secondary' || result.conductType === 'primary_high') {
    lines.push('Segurança: Se uso de anlodipino, sinvastatina 20 mg; evitar se gestante/atazanavir+r/darunavir+r; repetir perfil lipídico em 3 meses.');
  }

  return lines.join('\n');
}
