/**
 * Conteúdos clínicos do protocolo PACK Brasil Adulto 2025 (páginas 134–136).
 */

export const AUTO_HIGH_RISK_CRITERIA = [
  {
    id: 'dcv_confirmada',
    title: 'DCV confirmada',
    description: 'IAM, AVC ou AIT prévio, angina ou doença arterial periférica.',
    shortLabel: 'DCV confirmada (prevenção secundária)',
  },
  {
    id: 'hf_ou_ldl190',
    title: 'Hipercolesterolemia familiar confirmada ou LDL ≥ 190 mg/dL',
    description: 'Diagnóstico confirmado de HF ou registro de LDL ≥ 190 mg/dL confirmado em novo exame.',
    shortLabel: 'HF confirmada ou LDL ≥ 190 mg/dL confirmado',
  },
  {
    id: 'dm_maior_40',
    title: 'Diabetes Mellitus + idade > 40 anos',
    description: 'Diagnóstico conhecido de diabetes em paciente com mais de 40 anos.',
    shortLabel: 'Diabetes Mellitus com idade > 40 anos',
  },
];

export const ADDITIONAL_RISK_FACTORS = [
  {
    id: 'hf_prematura',
    label: 'História familiar de DCV prematura ou hipercolesterolemia familiar',
    detail: 'Pai/irmão com IAM ou morte por DCV prematura (homem < 55 anos ou mulher < 65 anos).',
  },
  {
    id: 'imc_ca',
    label: 'IMC > 25 (ou > 27 se > 65 anos) / Circunferência abdominal aumentada',
    detail: 'CA > 88 cm (mulher) ou > 102 cm (homem).',
  },
  {
    id: 'has',
    label: 'Hipertensão Arterial Sistêmica (HAS)',
    detail: 'Diagnóstico conhecido de hipertensão ou PA ≥ 140/90 mmHg (se ainda não hipertenso).',
  },
  {
    id: 'hiv_mental_med',
    label: 'HIV / Transtorno mental grave / Antipsicóticos atípicos ou corticoide crônico',
    detail: 'Esquizofrenia, TAB grave, outras psicoses, risperidona, quetiapina, olanzapina, clozapina.',
  },
  {
    id: 'drc_sinais',
    label: 'DRC (TFGe < 60) / Sinais clínicos de colesterol elevado',
    detail: 'Anel claro ao redor da córnea, nódulos amarelados nas pálpebras ou nos tendões.',
  },
];

export const SAFETY_BADGES = [
  {
    id: 'anlodipino',
    label: 'Se usa anlodipino → sinvastatina 20 mg',
    tone: 'warning',
  },
  {
    id: 'contraindicacoes',
    label: 'Evitar sinvastatina se gestante, atazanavir/ritonavir ou darunavir/ritonavir',
    tone: 'danger',
  },
  {
    id: 'repetir_perfil',
    label: 'Repetir perfil lipídico em 3 meses após iniciar/trocar estatina',
    tone: 'neutral',
  },
];

export const FRAMINGHAM_30Y_URL =
  'https://www.framinghamheartstudy.org/fhs-risk-functions/cardiovascular-disease-30-year-risk/';

export const RISK_TIERS = {
  green: {
    id: 'green',
    label: 'Baixo risco',
    rangeLabel: '< 5%',
    headerBg: '#6F9E3C',
    headerText: '#FFFFFF',
    softBg: '#EEF5E6',
    border: '#B8D49B',
    text: '#355415',
    badgeBg: '#6F9E3C',
  },
  yellow: {
    id: 'yellow',
    label: 'Baixo risco (< 10%)',
    rangeLabel: '5% a < 10%',
    headerBg: '#D9A008',
    headerText: '#FFFFFF',
    softBg: '#FDF7E2',
    border: '#EAD07A',
    text: '#6A4B00',
    badgeBg: '#C49004',
  },
  orange: {
    id: 'orange',
    label: 'Risco moderado',
    rangeLabel: '10% a < 20%',
    headerBg: '#D96B14',
    headerText: '#FFFFFF',
    softBg: '#FDF0E4',
    border: '#ECC09B',
    text: '#7A3906',
    badgeBg: '#C95E0C',
  },
  red: {
    id: 'red',
    label: 'Alto risco',
    rangeLabel: '20% a < 30%',
    headerBg: '#C62828',
    headerText: '#FFFFFF',
    softBg: '#FDECEC',
    border: '#E9AAAA',
    text: '#7F1616',
    badgeBg: '#B71C1C',
  },
  burgundy: {
    id: 'burgundy',
    label: 'Muito alto risco',
    rangeLabel: '≥ 30%',
    headerBg: '#7A1228',
    headerText: '#FFFFFF',
    softBg: '#F7E8EC',
    border: '#D5A2AE',
    text: '#5A0C1C',
    badgeBg: '#7A1228',
  },
};
