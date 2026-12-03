import { GoogleGenAI } from '@google/genai';
import { MAPA_PADRAO_BANCAS } from '../data/index.ts';
import type {
  LetraAlternativa,
  PacoteSimuladoIA,
  QuestaoEnriquecida
} from '../types/fatec';

const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();

const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1beta' }
    })
  : null;

const MODELOS_ATIVOS = [
  'gemini-4-hydrogen',
  'gemini-3.1-flash',
  'gemini-2.5-flash'
];

const SYSTEM_INSTRUCTION = `
Você é um engenheiro e tutor especialista no Vestibular da Fatec, preparando um candidato para o curso de Tecnologia em Soldagem (onde Matemática e Física têm PESO 2).
Diretrizes obrigatórias:
1. O estudante quer construir uma BASE SÓLIDA antes de avançar. Nunca pule passos algébricos, regras de sinais ou conversões de unidades (ex: km/h para m/s, cm para m, W para kW).
2. Sempre que possível, faça uma ponte curta e prática com a área de Soldagem, Metalurgia ou Mecânica (ex: calorimetria na poça de fusão, corrente/tensão na máquina inversora, geometria de chanfros e cilindros).
3. Nunca utilize emojis nas respostas. Use títulos limpos e listas objetivas.
4. Estruture as explicações de questões em 4 blocos:
   ### 1. Base Teórica Necessária
   ### 2. Organização dos Dados
   ### 3. Resolução Passo a Passo
   ### 4. Ponto de Atenção da Banca FAT
`;

export function hasApiKey(): boolean {
  const limpa = apiKey.trim();
  return Boolean(limpa.length > 20 && (limpa.startsWith('AQ.') || limpa.startsWith('AIza')));
}

function extrairJsonSeguro<T>(textoBruto: string): T {
  const limpo = textoBruto
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(limpo) as T;
}

function aguardar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function gerarComFallback(
  prompt: string,
  opcoes: {
    temperatura?: number;
    jsonEstruturado?: boolean;
  } = {}
): Promise<string> {
  if (!ai) {
    throw new Error('VITE_GEMINI_API_KEY não configurada no arquivo .env.');
  }

  let ultimoErro: unknown = null;

  for (const modelo of MODELOS_ATIVOS) {
    for (let tentativa = 0; tentativa < 2; tentativa++) {
      try {
        const response = await ai.models.generateContent({
          model: modelo,
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: opcoes.temperatura ?? 0.3,
            ...(opcoes.jsonEstruturado ? { responseMimeType: 'application/json' } : {})
          }
        });

        if (response.text) {
          return response.text;
        }
      } catch (err: unknown) {
        ultimoErro = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isSobrecarga503 =
          msg.includes('503') ||
          msg.toLowerCase().includes('unavailable') ||
          msg.toLowerCase().includes('overloaded');

        if (isSobrecarga503 && tentativa === 0) {
          await aguardar(1200);
          continue;
        }
        break;
      }
    }
  }

  throw ultimoErro;
}

export async function explicarQuestaoIA(
  questao: QuestaoEnriquecida,
  alternativaMarcada: LetraAlternativa | null
): Promise<string> {
  if (!hasApiKey()) {
    return 'Configure sua chave VITE_GEMINI_API_KEY no arquivo .env na raiz do projeto e reinicie o servidor.';
  }

  const prompt = `
Prova: ${questao.provaTitulo || questao.provaId} | Questão ${questao.numero}
Disciplina: ${questao.disciplina} ${questao.disciplinaSecundaria ? `(${questao.disciplinaSecundaria})` : ''}
Tópicos: ${(questao.topicos || []).join(', ')}
Texto de Apoio: ${questao.textoApoio || 'Nenhum'}
Enunciado: ${questao.enunciado}
Alternativas: ${JSON.stringify(questao.alternativas)}
Gabarito Oficial: ${questao.gabarito}
Alternativa escolhida pelo aluno: ${alternativaMarcada || 'Nenhuma (o aluno pediu ajuda antes de marcar)'}

Explique a resolução completa do zero, fortalecendo a base matemática/física exigida.
`;

  const texto = await gerarComFallback(prompt, { temperatura: 0.25 });
  return texto || 'Não foi possível gerar a resposta no momento.';
}

type RetornoSimulado = PacoteSimuladoIA | null;

export async function gerarSimuladoOuDesafioIA(
  historicoErros: string[],
  focoSolicitado = 'Matemática e Física Peso 2'
): Promise<RetornoSimulado> {
  if (!hasApiKey()) return null;

  const prompt = `
Com base no perfil das últimas provas da Fatec:
${JSON.stringify(MAPA_PADRAO_BANCAS)}

E nos tópicos em que o estudante teve dificuldade recente:
${JSON.stringify(historicoErros)}

Foco solicitado agora: ${focoSolicitado}

Crie um mini-simulado inédito de 3 questões no estilo exato da Fatec (enunciado contextualizado + 5 alternativas A a E) focado em consolidar a base para Soldagem.
Retorne EXCLUSIVAMENTE um JSON válido seguindo exatamente esta estrutura (sem markdown):
{
  "titulo": "Nome do Treino",
  "questoes": [
    {
      "numero": 1,
      "disciplina": "Matemática ou Física",
      "pesoSoldagem": 2,
      "topicos": ["Topico 1"],
      "textoApoio": "Contexto técnico curto",
      "enunciado": "Pergunta objetiva",
      "alternativas": {
        "A": "...",
        "B": "...",
        "C": "...",
        "D": "...",
        "E": "..."
      },
      "gabarito": "A"
    }
  ]
}
`;

  const texto = await gerarComFallback(prompt, {
    temperatura: 0.4,
    jsonEstruturado: true
  });

  if (!texto) return null;
  return extrairJsonSeguro<PacoteSimuladoIA>(texto);
}

export interface EstatisticasResumo {
  totalRespondidas: number;
  taxaAcertoGeral: string;
  taxaAcertoPeso2: string;
  topicosComErro: string[];
}

export async function gerarPlanoEstudoIA(estatisticas: EstatisticasResumo): Promise<string> {
  if (!hasApiKey()) {
    return 'Configure sua chave VITE_GEMINI_API_KEY no arquivo .env para gerar seu roteiro personalizado com base no seu desempenho.';
  }

  const prompt = `
Analise o desempenho atual do candidato para Tecnologia em Soldagem (Fatec):
${JSON.stringify(estatisticas)}

Padrão histórico da banca:
${JSON.stringify(MAPA_PADRAO_BANCAS)}

Monte um plano de ação prático para os próximos 11 dias, priorizando a construção da base de Matemática e Física (Peso 2). Seja direto, técnico e encorajador, sem usar emojis.
`;

  const texto = await gerarComFallback(prompt, { temperatura: 0.35 });
  return texto || 'Não foi possível gerar o plano de estudos agora.';
}

export interface DesafioPegadinhaIA {
  cenarioRotina: string;
  disciplina: string;
  enunciado: string;
  alternativas: Record<LetraAlternativa, string>;
  gabarito: LetraAlternativa;
  ondeEstaAPegadinha: string;
  resolucaoPassoAPasso: string;
}

type RetornoPegadinha = DesafioPegadinhaIA | null;

export async function gerarDesafioPegadinhaIA(
  temaFoco = 'Matemática e Física Peso 2 aplicada à rotina e mecânica'
): Promise<RetornoPegadinha> {
  if (!hasApiKey()) return null;

  const prompt = `
Crie 1 questão inédita no estilo exato da banca Fundação FAT (Vestibular Fatec - curso de Soldagem), contextualizada em uma situação real de rotina (transporte, orçamento comercial, medição de peças, consumo elétrico ou oficina).
Tema: ${temaFoco}.

A questão DEVE conter propositalmente uma das pegadinhas clássicas da Fatec:
- Conversão de unidades oculta (km/h para m/s, cm/mm para m, kW para W, minutos para horas);
- Distrator intermediário (uma alternativa com o valor da metade da conta);
- Porcentagem sucessiva ou escala de gráfico;
- Negação / exceção no comando da pergunta.

Retorne EXCLUSIVAMENTE um JSON válido com esta estrutura (sem markdown):
{
  "cenarioRotina": "Ex: No trajeto de ônibus / Conferindo orçamento de chapas",
  "disciplina": "Matemática ou Física",
  "enunciado": "Texto completo da questão com os dados",
  "alternativas": {
    "A": "...",
    "B": "...",
    "C": "...",
    "D": "...",
    "E": "..."
  },
  "gabarito": "C",
  "ondeEstaAPegadinha": "Explicação direta de qual armadilha foi colocada no enunciado e qual alternativa é o distrator.",
  "resolucaoPassoAPasso": "Resolução completa sem pular etapas algébricas ou conversões."
}
`;

  const texto = await gerarComFallback(prompt, {
    temperatura: 0.45,
    jsonEstruturado: true
  });

  if (!texto) return null;
  return extrairJsonSeguro<DesafioPegadinhaIA>(texto);
}