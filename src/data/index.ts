import fatec2024_1 from './provas/fatec-2024-1.json';
import fatec2026_1 from './provas/fatec-2026-1.json';
import fatec2026_2 from './provas/fatec-2026-2.json';
import type { LetraAlternativa, QuestaoEnriquecida } from '../types/fatec';

export type QuestaoBase = Omit<QuestaoEnriquecida, 'provaId' | 'provaTitulo'>;

export interface ProvaOficial {
  id: string;
  titulo: string;
  ano: number;
  semestre: 1 | 2;
  dataAplicacao: string;
  temaRedacao: string;
  questoes: QuestaoBase[];
}

export const PROVAS_OFICIAIS: ProvaOficial[] = [
  fatec2026_2 as ProvaOficial,
  fatec2026_1 as ProvaOficial,
  fatec2024_1 as ProvaOficial,
];

export const PROVAS = PROVAS_OFICIAIS;

export const PROVAS_POR_ID: Record<string, ProvaOficial> = PROVAS_OFICIAIS.reduce(
  (acc, prova) => {
    acc[prova.id] = prova;
    return acc;
  },
  {} as Record<string, ProvaOficial>
);

export function getProvaById(id: string): ProvaOficial | undefined {
  return PROVAS_POR_ID[id];
}

export function isQuestaoPeso2(questao: {
  pesoSoldagem?: number;
  disciplina: string;
  disciplinaSecundaria?: string;
}): boolean {
  if (questao.pesoSoldagem === 2) return true;
  const materiasPeso2 = ['Matemática', 'Física'];
  return (
    materiasPeso2.includes(questao.disciplina) ||
    (questao.disciplinaSecundaria !== undefined &&
      materiasPeso2.includes(questao.disciplinaSecundaria))
  );
}

export function getTodasQuestoes(): QuestaoEnriquecida[] {
  return PROVAS_OFICIAIS.flatMap((prova) =>
    prova.questoes.map(
      (questao: QuestaoBase): QuestaoEnriquecida => ({
        ...questao,
        provaId: prova.id,
        provaTitulo: prova.titulo,
      })
    )
  );
}

export function getQuestoesPeso2(): QuestaoEnriquecida[] {
  return getTodasQuestoes().filter((questao) => isQuestaoPeso2(questao));
}

export function getQuestoesPorDisciplina(disciplina: string): QuestaoEnriquecida[] {
  return getTodasQuestoes().filter(
    (questao) =>
      questao.disciplina === disciplina || questao.disciplinaSecundaria === disciplina
  );
}

export function getTodasDisciplinas(): string[] {
  const disciplinas = new Set<string>();
  for (const questao of getTodasQuestoes()) {
    disciplinas.add(questao.disciplina);
  }
  return Array.from(disciplinas).sort();
}

/**
 * Mapa consolidado do padrão de cobrança das últimas edições do Vestibular Fatec
 * (Fundação FAT), utilizado pelo Tutor IA para gerar simulados inéditos e planos de estudo.
 */
export const MAPA_PADRAO_BANCAS = {
  banca: 'Fundação FAT (Centro Paula Souza)',
  formatoAtual: '60 questões objetivas + Redação (dissertativo-argumentativa ou narrativa)',
  pesoSoldagem: {
    peso2: ['Matemática', 'Física'],
    peso1: [
      'Português',
      'Inglês',
      'Química',
      'Biologia',
      'História',
      'Geografia',
      'Raciocínio Lógico',
      'Multidisciplinar',
    ],
  },
  distribuicaoPorDisciplina60Questoes: {
    Biologia: 5,
    Fisica: 5,
    Geografia: 5,
    Historia: 5,
    Ingles: 5,
    Matematica: 8,
    Quimica: 5,
    RaciocinioLogico: 5,
    Portugues: 8,
    Multidisciplinar: 9,
  },
  topicosRecorrentesPeso2: {
    Matematica: [
      'Porcentagem, razão, proporção e regra de três composta',
      'Funções do 1º e 2º grau, exponenciais e logarítmicas aplicadas',
      'Trigonometria no triângulo retângulo e funções trigonométricas periódicas',
      'Geometria plana e espacial (áreas, perímetros, circunferência, volumes de cilindros e prismas)',
      'Progressões (PA e PG), análise combinatória básica e leitura de matrizes',
    ],
    Fisica: [
      'Cinemática escalar e vetorial (MRU, MRUV, lançamento oblíquo e queda livre)',
      'Dinâmica (Leis de Newton, força de atrito, trabalho, potência e energia mecânica)',
      'Termologia e Calorimetria (escalas termométricas, calor sensível, calor latente e dilatação térmica)',
      'Eletrodinâmica (potência elétrica, tensão, corrente, resistência e consumo de energia)',
      'Ondulatória e Óptica (equação fundamental v = λ·f, ondas eletromagnéticas, reflexão e refração)',
    ],
  },
  estiloEnunciados: [
    'Textos curtos de divulgação científica, reportagens recentes, gráficos, tabelas, tirinhas e infográficos',
    'Questões multidisciplinares que exigem cálculo matemático ou físico em contextos de biologia, astronomia, inglês ou tecnologia',
    'Cobrança recorrente de conversão de unidades (nm para m, km para m, minutos para segundos, g/mol)',
  ],
};

export function calcularNotaObjetivaSoldagem(
  prova: ProvaOficial,
  respostasUsuario: Record<number, LetraAlternativa>
): {
  acertosSimples: number;
  totalQuestoes: number;
  pontosObtidos: number;
  pontosMaximos: number;
  notaObjetiva: number;
} {
  let acertosSimples = 0;
  let pontosObtidos = 0;
  let pontosMaximos = 0;

  for (const questao of prova.questoes) {
    const peso = isQuestaoPeso2(questao) ? 2 : 1;
    pontosMaximos += peso;
    if (respostasUsuario[questao.numero] === questao.gabarito) {
      acertosSimples += 1;
      pontosObtidos += peso;
    }
  }

  const notaObjetiva = pontosMaximos > 0 ? (100 * pontosObtidos) / pontosMaximos : 0;

  return {
    acertosSimples,
    totalQuestoes: prova.questoes.length,
    pontosObtidos,
    pontosMaximos,
    notaObjetiva: Number(notaObjetiva.toFixed(2)),
  };
}