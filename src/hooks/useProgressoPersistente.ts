import { useState, useEffect, useCallback } from 'react';
import type { LetraAlternativa, QuestaoEnriquecida } from '../types/fatec';

export interface RegistroResposta {
  questaoId: string; // ex: "fatec-2026-1-Q33"
  provaId: string;
  numero: number;
  disciplina: string;
  pesoSoldagem: number;
  topicos: string[];
  alternativaMarcada: LetraAlternativa;
  acertou: boolean;
  respondidaEm: string;
}

export interface EstadoProgresso {
  versao: number;
  xpTotal: number;
  historicoRespostas: Record<string, RegistroResposta>;
  questoesExtrasIA: QuestaoEnriquecida[];
  ultimaAtualizacao: string;
}

const STORAGE_KEY = 'fatec_soldagem_progresso_v1';

const ESTADO_INICIAL: EstadoProgresso = {
  versao: 1,
  xpTotal: 0,
  historicoRespostas: {},
  questoesExtrasIA: [],
  ultimaAtualizacao: new Date().toISOString(),
};

export function useProgressoPersistente() {
  const [progresso, setProgresso] = useState<EstadoProgresso>(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (!salvo) return ESTADO_INICIAL;
      const parsed = JSON.parse(salvo) as EstadoProgresso;
      return {
        ...ESTADO_INICIAL,
        ...parsed,
        historicoRespostas: parsed.historicoRespostas || {},
        questoesExtrasIA: parsed.questoesExtrasIA || [],
      };
    } catch {
      return ESTADO_INICIAL;
    }
  });

  // Salva automaticamente no navegador sempre que o estado mudar
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progresso));
    } catch (err) {
      console.error('Falha ao salvar progresso no localStorage:', err);
    }
  }, [progresso]);

  const registrarResposta = useCallback(
    (
      questao: QuestaoEnriquecida,
      alternativaMarcada: LetraAlternativa,
      acertou: boolean
    ) => {
      const questaoId = `${questao.provaId}-Q${questao.numero}`;
      const ganhoXp = acertou ? (questao.pesoSoldagem === 2 ? 25 : 15) : 5;

      setProgresso((prev) => {
        const jaRespondida = Boolean(prev.historicoRespostas[questaoId]);
        return {
          ...prev,
          xpTotal: jaRespondida ? prev.xpTotal : prev.xpTotal + ganhoXp,
          ultimaAtualizacao: new Date().toISOString(),
          historicoRespostas: {
            ...prev.historicoRespostas,
            [questaoId]: {
              questaoId,
              provaId: questao.provaId,
              numero: questao.numero,
              disciplina: questao.disciplina,
              pesoSoldagem: questao.pesoSoldagem,
              topicos: questao.topicos || [],
              alternativaMarcada,
              acertou,
              respondidaEm: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const adicionarQuestoesIA = useCallback((novasQuestoes: QuestaoEnriquecida[]) => {
    setProgresso((prev) => ({
      ...prev,
      ultimaAtualizacao: new Date().toISOString(),
      questoesExtrasIA: [...novasQuestoes, ...prev.questoesExtrasIA],
    }));
  }, []);

  // Baixa um arquivo .json com todo o progresso para guardar no Drive/PC
  const exportarBackupJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(progresso, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dataHoje = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `backup-fatec-soldagem-${dataHoje}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [progresso]);

  // Restaura o progresso a partir de um arquivo .json exportado anteriormente
  const importarBackupJSON = useCallback((arquivo: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const conteudo = JSON.parse(String(reader.result)) as EstadoProgresso;
          if (!conteudo || typeof conteudo.historicoRespostas !== 'object') {
            throw new Error('Formato de arquivo de backup inválido.');
          }
          setProgresso({
            versao: 1,
            xpTotal: Number(conteudo.xpTotal) || 0,
            historicoRespostas: conteudo.historicoRespostas,
            questoesExtrasIA: Array.isArray(conteudo.questoesExtrasIA)
              ? conteudo.questoesExtrasIA
              : [],
            ultimaAtualizacao: new Date().toISOString(),
          });
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Erro ao ler o arquivo.'));
      reader.readAsText(arquivo);
    });
  }, []);

  const resetarProgresso = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProgresso(ESTADO_INICIAL);
  }, []);

  return {
    progresso,
    registrarResposta,
    adicionarQuestoesIA,
    exportarBackupJSON,
    importarBackupJSON,
    resetarProgresso,
  };
}