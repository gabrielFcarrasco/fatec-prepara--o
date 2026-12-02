import React, { useState, useEffect, useRef } from 'react';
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
const QUESTOES_IA_KEY = 'fatec_soldagem_questoes_ia_v1';

const PROGRESSO_INICIAL: ProgressoUsuario = {
  xp: 0,
  respostas: {},
  streakAtual: 0,
  melhorStreak: 0
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AbaNavegacao>('dashboard');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avisoBackup, setAvisoBackup] = useState<string>('');

  const [questoesExtrasIA, setQuestoesExtrasIA] = useState<QuestaoEnriquecida[]>(() => {
    try {
      const salvas = localStorage.getItem(QUESTOES_IA_KEY);
      return salvas ? (JSON.parse(salvas) as QuestaoEnriquecida[]) : [];
    } catch {
      return [];
    }
  });

  const [progresso, setProgresso] = useState<ProgressoUsuario>(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (!salvo) return PROGRESSO_INICIAL;
      const parsed = JSON.parse(salvo) as ProgressoUsuario;
      return {
        ...PROGRESSO_INICIAL,
        ...parsed,
        respostas: parsed.respostas || {}
      };
    } catch {
      return PROGRESSO_INICIAL;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progresso));
    } catch {
      // ignora erro de quota
    }
  }, [progresso]);

  useEffect(() => {
    try {
      localStorage.setItem(QUESTOES_IA_KEY, JSON.stringify(questoesExtrasIA));
    } catch {
      // ignora erro de quota
    }
  }, [questoesExtrasIA]);

  function handleRegistrarResposta(
    questao: QuestaoEnriquecida,
    alternativaMarcada: LetraAlternativa,
    acertou: boolean
  ) {
    setProgresso((prev) => {
      const chaveQuestao = questao.uid || `${questao.provaId}-Q${questao.numero}`;
      const jaRespondida = Boolean(prev.respostas[chaveQuestao]);
      const ganhoXp = jaRespondida ? 0 : acertou ? (questao.pesoSoldagem === 2 ? 25 : 15) : 5;
      const novoStreak = acertou ? (prev.streakAtual || 0) + 1 : 0;
      const melhorStreak = Math.max(prev.melhorStreak || 0, novoStreak);

      return {
        ...prev,
        xp: (prev.xp || 0) + ganhoXp,
        streakAtual: novoStreak,
        melhorStreak,
        respostas: {
          ...prev.respostas,
          [chaveQuestao]: {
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

  function handleExportarBackup() {
    const pacoteBackup = {
      versao: 1,
      exportadoEm: new Date().toISOString(),
      progresso,
      questoesExtrasIA
    };
    const blob = new Blob([JSON.stringify(pacoteBackup, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dataHoje = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `fatec-soldagem-backup-${dataHoje}.json`;
    link.click();
    URL.revokeObjectURL(url);

    setAvisoBackup('Backup baixado com sucesso.');
    setTimeout(() => setAvisoBackup(''), 3000);
  }

  function handleImportarBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const dados = JSON.parse(String(reader.result));
        const progressoImportado: ProgressoUsuario = dados.progresso ? dados.progresso : dados;

        if (!progressoImportado || typeof progressoImportado.respostas !== 'object') {
          throw new Error('Arquivo inválido');
        }

        setProgresso({
          ...PROGRESSO_INICIAL,
          ...progressoImportado,
          respostas: progressoImportado.respostas || {}
        });

        if (Array.isArray(dados.questoesExtrasIA)) {
          setQuestoesExtrasIA(dados.questoesExtrasIA);
        }

        setAvisoBackup('Progresso restaurado com sucesso.');
      } catch {
        setAvisoBackup('Arquivo de backup inválido.');
      } finally {
        e.target.value = '';
        setTimeout(() => setAvisoBackup(''), 3500);
      }
    };
    reader.readAsText(arquivo);
  }

  const totalRespondidas = Object.keys(progresso.respostas || {}).length;

  return (
    <Layout activeTab={activeTab} onChangeTab={setActiveTab} xp={progresso.xp || 0}>
      <div
        className="glass-card"
        style={{
          padding: '10px 16px',
          marginBottom: 18,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.84rem' }}>
          <span className="badge badge-arc">Salvo automaticamente</span>
          <span style={{ color: 'var(--text-secondary)' }}>
            {totalRespondidas} {totalRespondidas === 1 ? 'questão registrada' : 'questões registradas'}
          </span>
          {avisoBackup && (
            <strong style={{ color: 'var(--accent-arc-hover)' }}>{avisoBackup}</strong>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '6px 12px', minHeight: 34, fontSize: '0.82rem' }}
            onClick={handleExportarBackup}
          >
            Exportar Backup (.json)
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '6px 12px', minHeight: 34, fontSize: '0.82rem' }}
            onClick={() => fileInputRef.current?.click()}
          >
            Restaurar Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportarBackup}
            style={{ display: 'none' }}
          />
        </div>
      </div>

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