import React, { useState } from 'react';
import { getTodasQuestoes, getQuestoesPeso2, PROVAS_OFICIAIS } from '../data/index.ts';
import { gerarPlanoEstudoIA } from '../services/geminiTutor.ts';
import MarkdownRenderer from '../components/MarkdownRenderer.tsx';
import type { AbaNavegacao, ProgressoUsuario } from '../types/fatec';
import {
  IconTarget,
  IconSpark,
  IconArrowRight,
  IconBrain,
  IconShield
} from '../components/Icons.tsx';

interface DashboardProps {
  progresso: ProgressoUsuario;
  onNavigate: (tab: AbaNavegacao) => void;
}

export default function Dashboard({ progresso, onNavigate }: DashboardProps) {
  const [planoIA, setPlanoIA] = useState<string>('');
  const [loadingPlano, setLoadingPlano] = useState<boolean>(false);

  const todas = getTodasQuestoes();
  const peso2 = getQuestoesPeso2();

  const respondidasIds = Object.keys(progresso.respostas || {});
  const acertos = respondidasIds.filter((uid) => progresso.respostas[uid]?.acertou).length;
  const taxaGeral = respondidasIds.length > 0 ? Math.round((acertos / respondidasIds.length) * 100) : 0;

  const peso2Respondidas = peso2.filter((q) => Boolean(progresso.respostas[q.uid]));
  const peso2Acertos = peso2Respondidas.filter((q) => progresso.respostas[q.uid]?.acertou).length;
  const taxaPeso2 =
    peso2Respondidas.length > 0 ? Math.round((peso2Acertos / peso2Respondidas.length) * 100) : 0;

  async function handleGerarPlano() {
    setLoadingPlano(true);
    try {
      const errosRecentes = respondidasIds
        .filter((uid) => !progresso.respostas[uid]?.acertou)
        .flatMap((uid) => progresso.respostas[uid]?.topicos || []);

      const texto = await gerarPlanoEstudoIA({
        totalRespondidas: respondidasIds.length,
        taxaAcertoGeral: `${taxaGeral}%`,
        taxaAcertoPeso2: `${taxaPeso2}%`,
        topicosComErro: errosRecentes
      });
      setPlanoIA(texto);
    } catch {
      setPlanoIA('Não foi possível conectar ao Gemini agora. Verifique sua chave no arquivo .env.');
    } finally {
      setLoadingPlano(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section className="glass-card" style={{ borderColor: 'var(--border-accent)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
          <div style={{ maxWidth: 640 }}>
            <span className="badge badge-peso2" style={{ marginBottom: 10 }}>
              FOCO: TECNOLOGIA EM SOLDAGEM
            </span>
            <h1 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.85rem)', fontWeight: 700, marginBottom: 8 }}>
              Central de Preparação & Base Técnica
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              Resolva questões reais das últimas provas da Fatec, treine no modo de alta velocidade para Peso 2 e peça explicações passo a passo ao Tutor IA sempre que travar na base.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn btn-primary" onClick={() => onNavigate('simulado')}>
              <span>Iniciar Simulado</span>
              <IconArrowRight size={18} />
            </button>
            <button className="btn btn-weld" onClick={() => onNavigate('arena')}>
              <IconSpark size={18} />
              <span>Arena Peso 2</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid-stats">
        <div className="glass-card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
            Banco de Questões
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
            {todas.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-arc)', marginTop: 4 }}>
            {PROVAS_OFICIAIS.length} prova(s) carregada(s)
          </div>
        </div>

        <div className="glass-card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
            Precisão Peso 2 (Mat/Fís)
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent-weld)' }}>
            {taxaPeso2}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
            {peso2Acertos}/{peso2Respondidas.length} acertos
          </div>
        </div>

        <div className="glass-card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
            Precisão Geral
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--success)' }}>
            {taxaGeral}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
            {acertos}/{respondidasIds.length} resolvidas
          </div>
        </div>

        <div className="glass-card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
            Sequência Máxima
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
            {progresso.melhorStreak || 0}x
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Acertos seguidos na Arena
          </div>
        </div>
      </section>

      <section className="grid-2col">
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IconTarget size={20} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Roteiro de Construção da Base</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Antes de decorar fórmulas complexas, domine os 3 pilares que mais derrubam candidatos na Fatec:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              className="glass-card interactive"
              style={{ padding: 14, cursor: 'pointer' }}
              onClick={() => onNavigate('base')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.92rem' }}>1. Conversão de Unidades & Proporção</strong>
                <span className="badge badge-arc">ESSENCIAL</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                km/h para m/s, mm para m, kW para W e regra de três direta/inversa.
              </p>
            </div>

            <div
              className="glass-card interactive"
              style={{ padding: 14, cursor: 'pointer' }}
              onClick={() => onNavigate('base')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.92rem' }}>2. Geometria Aplicada a Peças & Tanques</strong>
                <span className="badge badge-peso2">PESO 2</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Triângulo retângulo, área de círculo, volume de cilindro e esfera.
              </p>
            </div>

            <div
              className="glass-card interactive"
              style={{ padding: 14, cursor: 'pointer' }}
              onClick={() => onNavigate('base')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.92rem' }}>3. Energia, Potência Elétrica e Calor</strong>
                <span className="badge badge-peso2">PESO 2</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                P = U·i, cálculo de kWh e calor sensível (Q = m·c·Δθ).
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <IconBrain size={20} />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Diagnóstico do Tutor IA</h2>
            </div>
            <IconShield size={18} />
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            A IA analisa seus acertos, erros e o histórico das últimas provas da Fatec para montar seu plano semanal.
          </p>

          <button className="btn btn-primary" onClick={handleGerarPlano} disabled={loadingPlano}>
            <IconSpark size={18} />
            <span>{loadingPlano ? 'Analisando desempenho...' : 'Gerar Plano Semanal com IA'}</span>
          </button>

          {planoIA && (
            <div
              style={{
                marginTop: 8,
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(11, 15, 23, 0.75)',
                border: '1px solid var(--border-subtle)',
                maxHeight: 340,
                overflowY: 'auto'
              }}
            >
              <MarkdownRenderer content={planoIA} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
