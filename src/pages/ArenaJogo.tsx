import React, { useState, useEffect } from 'react';
import { getQuestoesPeso2 } from '../data/index.ts';
import type { LetraAlternativa, QuestaoEnriquecida } from '../types/fatec';
import { IconArena, IconShield, IconSpark, IconCheck, IconX } from '../components/Icons.tsx';

interface ArenaJogoProps {
  onRegistrarResposta: (
    questao: QuestaoEnriquecida,
    alternativaMarcada: LetraAlternativa,
    acertou: boolean
  ) => void;
}

interface FeedbackArena {
  tipo: 'acerto' | 'erro' | 'timeout';
  msg: string;
}

export default function ArenaJogo({ onRegistrarResposta }: ArenaJogoProps) {
  const pool = getQuestoesPeso2();

  const [jogando, setJogando] = useState<boolean>(false);
  const [integridade, setIntegridade] = useState<number>(100);
  const [streak, setStreak] = useState<number>(0);
  const [pontosRodada, setPontosRodada] = useState<number>(0);
  const [tempoRestante, setTempoRestante] = useState<number>(90);
  const [indice, setIndice] = useState<number>(0);
  const [feedback, setFeedback] = useState<FeedbackArena | null>(null);
  const [ordemQuestoes, setOrdemQuestoes] = useState<QuestaoEnriquecida[]>([]);

  function iniciarPartida() {
    const embaralhadas = [...pool].sort(() => Math.random() - 0.5);
    setOrdemQuestoes(embaralhadas);
    setIntegridade(100);
    setStreak(0);
    setPontosRodada(0);
    setTempoRestante(90);
    setIndice(0);
    setFeedback(null);
    setJogando(true);
  }

  useEffect(() => {
    if (!jogando || feedback) return;
    if (tempoRestante <= 0) {
      setIntegridade((hp) => Math.max(0, hp - 35));
      setStreak(0);
      setFeedback({ tipo: 'timeout', msg: 'Tempo esgotado! O arco esfriou (-35% integridade).' });
      return;
    }
    const timer = window.setTimeout(() => setTempoRestante((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [jogando, tempoRestante, feedback]);

  const questao: QuestaoEnriquecida | undefined = ordemQuestoes[indice];
  const gameOver = jogando && (integridade <= 0 || !questao);

  function responder(letra: LetraAlternativa) {
    if (feedback || !questao) return;
    const acertou = letra === questao.gabarito;
    onRegistrarResposta(questao, letra, acertou);

    if (acertou) {
      const novoStreak = streak + 1;
      const ganho = 50 * novoStreak;
      setStreak(novoStreak);
      setPontosRodada((p) => p + ganho);
      setIntegridade((hp) => Math.min(100, hp + 10));
      setFeedback({
        tipo: 'acerto',
        msg: `Cordão perfeito! +${ganho} pts (Combo ${novoStreak}x)`
      });
    } else {
      setStreak(0);
      setIntegridade((hp) => Math.max(0, hp - 35));
      setFeedback({
        tipo: 'erro',
        msg: `Porosidade na solda! Gabarito era ${questao.gabarito} (-35% integridade).`
      });
    }
  }

  function proximaRodada() {
    setFeedback(null);
    setTempoRestante(90);
    setIndice((i) => i + 1);
  }

  if (!jogando) {
    return (
      <div className="glass-card" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center', padding: 32 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'var(--accent-weld-glow)',
            border: '1px solid var(--border-weld)',
            color: 'var(--accent-weld)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}
        >
          <IconArena size={28} />
        </div>
        <h1 style={{ fontSize: '1.5rem', marginBottom: 10 }}>Arena Peso 2: Desafio do Arco Elétrico</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
          Você tem 90 segundos por questão de Matemática ou Física. Cada acerto consecutivo multiplica sua pontuação e mantém a integridade do cordão de solda em 100%. Erros reduzem a integridade em 35%.
        </p>
        <button className="btn btn-weld" onClick={iniciarPartida}>
          <IconSpark size={18} />
          <span>Iniciar Desafio Agora</span>
        </button>
      </div>
    );
  }

  if (gameOver || !questao) {
    return (
      <div className="glass-card" style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', padding: 32 }}>
        <h2 style={{ fontSize: '1.45rem', marginBottom: 8 }}>
          {integridade <= 0 ? 'Integridade Zerada — Fim de Turno' : 'Todas as Questões Concluídas!'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
          Pontuação acumulada nesta sessão de treino intensivo:
        </p>
        <div
          style={{
            fontSize: '2.4rem',
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            color: 'var(--accent-weld)',
            marginBottom: 24
          }}
        >
          {pontosRodada} PTS
        </div>
        <button className="btn btn-primary" onClick={iniciarPartida}>
          Jogar Nova Rodada
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 780, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="glass-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <IconShield size={18} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Integridade: {integridade}%</span>
          </div>
          <span className="badge badge-weld">COMBO {streak}x</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-arc)' }}>
            {tempoRestante}s | {pontosRodada} PTS
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${integridade}%`,
              background: integridade > 40 ? 'linear-gradient(90deg, #38bdf8, #10b981)' : '#ef4444'
            }}
          />
        </div>
      </div>

      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="badge badge-peso2">{questao.disciplina} • PESO 2</span>
          <span className="badge badge-neutral">{questao.provaId}</span>
        </div>

        {questao.textoApoio && (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{questao.textoApoio}</p>
        )}

        <p style={{ fontSize: '1.02rem', fontWeight: 600 }}>{questao.enunciado}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
          {(Object.entries(questao.alternativas) as [LetraAlternativa, string][]).map(([letra, texto]) => (
            <button
              key={letra}
              className={`option-btn ${feedback && letra === questao.gabarito ? 'correct' : ''}`}
              disabled={Boolean(feedback)}
              onClick={() => responder(letra)}
            >
              <span className="option-letter">{letra}</span>
              <span style={{ paddingTop: 3 }}>{texto}</span>
            </button>
          ))}
        </div>

        {feedback && (
          <div
            style={{
              marginTop: 8,
              padding: 14,
              borderRadius: 'var(--radius-md)',
              background: feedback.tipo === 'acerto' ? 'var(--success-bg)' : 'var(--danger-bg)',
              border: `1px solid ${feedback.tipo === 'acerto' ? 'var(--success)' : 'var(--danger)'}`,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              {feedback.tipo === 'acerto' ? <IconCheck size={20} /> : <IconX size={20} />}
              <span>{feedback.msg}</span>
            </div>
            <button className="btn btn-primary" onClick={proximaRodada}>
              Continuar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
