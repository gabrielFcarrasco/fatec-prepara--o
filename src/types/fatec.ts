export type LetraAlternativa = 'A' | 'B' | 'C' | 'D' | 'E';

export type DisciplinaFatec =
  | 'Matemática'
  | 'Física'
  | 'Química'
  | 'Biologia'
  | 'História'
  | 'Geografia'
  | 'Português'
  | 'Inglês'
  | 'Raciocínio Lógico'
  | 'Multidisciplinar';

export interface AlternativasMap {
  A: string;
  B: string;
  C: string;
  D: string;
  E: string;
}

export interface QuestaoFatec {
  numero: number;
  disciplina: DisciplinaFatec | string;
  disciplinaSecundaria?: DisciplinaFatec | string | null;
  pesoSoldagem: 1 | 2;
  topicos: string[];
  textoApoio?: string | null;
  enunciado: string;
  imagem?: string | null;
  alternativas: AlternativasMap;
  gabarito: LetraAlternativa;
  anulada?: boolean;
}

export interface QuestaoEnriquecida extends QuestaoFatec {
  uid: string;
  provaId: string;
  provaTitulo: string;
}

export interface ProvaFatec {
  id: string;
  titulo: string;
  dataExame: string;
  totalQuestoes: number;
  temaRedacao: string;
  questoes: QuestaoFatec[];
}

export interface RespostaRegistrada {
  alternativaMarcada: LetraAlternativa;
  acertou: boolean;
  disciplina: string;
  topicos: string[];
  data: string;
}

export interface ProgressoUsuario {
  xp: number;
  streakAtual: number;
  melhorStreak: number;
  respostas: Record<string, RespostaRegistrada>;
}

export interface PacoteSimuladoIA {
  titulo: string;
  questoes: QuestaoFatec[];
}

export type AbaNavegacao = 'dashboard' | 'simulado' | 'arena' | 'base' | 'tutor';
