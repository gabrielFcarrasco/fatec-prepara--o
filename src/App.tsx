import React, { useState, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import Dashboard from './pages/Dashboard.tsx';
import Simulado from './pages/Simulado.tsx';
import ArenaJogo from './pages/ArenaJogo.tsx';
import BaseFormulas from './pages/BaseFormulas.tsx';
import GeradorIA from './pages/GeradorIA.tsx';
import type {
  AbaNavegacao,
  LetraAlternativa,
  ProgressoUsuario,
  QuestaoEnriquecida
} from './types/fatec';

const STORAGE_KEY = 'fatec_soldagem_progresso_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<AbaNavegacao>('dashboard');
  const [questoesExtrasIA, setQuestoesExtrasIA] = useState<QuestaoEnriquecida[]>([]);

  const [progresso, setProgresso] = useState<ProgressoUsuario>(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      return salvo
        ? (JSON.parse(salvo) as ProgressoUsuario)
        : { xp: 0, respostas: {}, streakAtual: 0, melhorStreak: 0 };
    } catch {
      return { xp: 0, respostas: {}, streakAtual: 0, melhorStreak: 0 };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progresso));
    } catch {
      // ignora erro de quota
    }
  }, [progresso]);

  function handleRegistrarResposta(
    questao: QuestaoEnriquecida,
    alternativaMarcada: LetraAlternativa,
    acertou: boolean
  ) {
    setProgresso((prev) => {
      const ganhoXp = acertou ? (questao.pesoSoldagem === 2 ? 25 : 15) : 5;
      const novoStreak = acertou ? (prev.streakAtual || 0) + 1 : 0;
      const melhorStreak = Math.max(prev.melhorStreak || 0, novoStreak);

      return {
        ...prev,
        xp: (prev.xp || 0) + ganhoXp,
        streakAtual: novoStreak,
        melhorStreak,
        respostas: {
          ...prev.respostas,
          [questao.uid]: {
            alternativaMarcada,
            acertou,
            disciplina: questao.disciplina,
            topicos: questao.topicos || [],
            data: new Date().toISOString()
          }
        }
      };
    });
  }

  function handleAdicionarQuestoesIA(novasQuestoes: QuestaoEnriquecida[]) {
    setQuestoesExtrasIA((prev) => [...novasQuestoes, ...prev]);
    setActiveTab('simulado');
  }

  return (
    <Layout activeTab={activeTab} onChangeTab={setActiveTab} xp={progresso.xp || 0}>
      {activeTab === 'dashboard' && (
        <Dashboard progresso={progresso} onNavigate={setActiveTab} />
      )}
      {activeTab === 'simulado' && (
        <Simulado
          onRegistrarResposta={handleRegistrarResposta}
          questoesExtras={questoesExtrasIA}
        />
      )}
      {activeTab === 'arena' && (
        <ArenaJogo onRegistrarResposta={handleRegistrarResposta} />
      )}
      {activeTab === 'base' && <BaseFormulas />}
      {activeTab === 'tutor' && (
        <GeradorIA
          progresso={progresso}
          onAdicionarQuestoesIA={handleAdicionarQuestoesIA}
        />
      )}
    </Layout>
  );
}
