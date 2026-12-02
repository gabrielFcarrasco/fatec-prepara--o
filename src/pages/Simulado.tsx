import React, { useState, useEffect } from 'react';
import { getTodasQuestoes, isQuestaoPeso2, PROVAS_OFICIAIS } from '../data/index.ts';
import { explicarQuestaoIA } from '../services/geminiTutor.ts';
import MarkdownRenderer from '../components/MarkdownRenderer.tsx';
import type { LetraAlternativa, QuestaoEnriquecida } from '../types/fatec';
import {
  IconFilter,
  IconClock,
  IconBrain,
  IconCheck,
  IconX,
  IconArrowLeft,
  IconArrowRight,
  IconCalc
} from '../components/Icons.tsx';

interface SimuladoProps {
  onRegistrarResposta: (
    questao: QuestaoEnriquecida,
    alternativaMarcada: LetraAlternativa,
    acertou: boolean
  ) => void;
  questoesExtras?: QuestaoEnriquecida[];
}

const selectStyle: React.CSSProperties = {
  background: 'rgba(15, 23, 42, 0.9)',
  color: 'var(--text-primary)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-sm)',
  padding: '8px 12px',
  fontFamily: 'var(--font-sans)',
  fontSize: '0.86rem',
  minHeight: 38
};

export default function Simulado({ onRegistrarResposta, questoesExtras = [] }: SimuladoProps) {
  const todasOficiais = getTodasQuestoes();
  const bancoCompleto = [...questoesExtras, ...todasOficiais];

  const [filtroProva, setFiltroProva] = useState<string>('TODAS');
  const [filtroDisciplina, setFiltroDisciplina] = useState<string>('PESO2');
  const [indiceAtual, setIndiceAtual] = useState<number>(0);
  const [alternativaSelecionada, setAlternativaSelecionada] = useState<LetraAlternativa | null>(null);
  const [confirmada, setConfirmada] = useState<boolean>(false);

  const [segundos, setSegundos] = useState<number>(0);
  const [timerAtivo, setTimerAtivo] = useState<boolean>(true);

  const [mostrarRascunho, setMostrarRascunho] = useState<boolean>(false);
  const [textoRascunho, setTextoRascunho] = useState<string>('');

  const [explicacaoIA, setExplicacaoIA] = useState<string>('');
  const [carregandoIA, setCarregandoIA] = useState<boolean>(false);

  useEffect(() => {
    if (!timerAtivo) return;
    const id = window.setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerAtivo]);

  const questoesFiltradas = bancoCompleto.filter((q) => {
    const passaProva = filtroProva === 'TODAS' || q.provaId === filtroProva;
    if (filtroDisciplina === 'PESO2') return passaProva && isQuestaoPeso2(q);
    if (filtroDisciplina === 'TODAS') return passaProva;
    return passaProva && (q.disciplina === filtroDisciplina || q.disciplinaSecundaria === filtroDisciplina);
  });

  const questaoAtual: QuestaoEnriquecida | null = questoesFiltradas[indiceAtual] || null;

  useEffect(() => {
    setAlternativaSelecionada(null);
    setConfirmada(false);
    setExplicacaoIA('');
  }, [indiceAtual, filtroProva, filtroDisciplina]);

  function formatarTempo(totalSeg: number): string {
    const min = Math.floor(totalSeg / 60).toString().padStart(2, '0');
    const sec = (totalSeg % 60).toString().padStart(2, '0');
    return `${min}:${sec}`;
  }

  function handleConfirmar() {
    if (!alternativaSelecionada || !questaoAtual) return;
    setConfirmada(true);
    const acertou = alternativaSelecionada === questaoAtual.gabarito;
    onRegistrarResposta(questaoAtual, alternativaSelecionada, acertou);
  }

  async function handlePedirExplicacao() {
    if (!questaoAtual) return;
    setCarregandoIA(true);
    try {
      const resp = await explicarQuestaoIA(questaoAtual, alternativaSelecionada);
      setExplicacaoIA(resp);
    } catch {
      setExplicacaoIA('Erro ao consultar o Tutor IA. Verifique sua conexão e a chave API.');
    } finally {
      setCarregandoIA(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="glass-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <IconFilter size={18} />
            <select
              value={filtroProva}
              onChange={(e) => {
                setFiltroProva(e.target.value);
                setIndiceAtual(0);
              }}
              style={selectStyle}
            >
              <option value="TODAS">Todas as Provas ({bancoCompleto.length} q.)</option>
              {PROVAS_OFICIAIS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titulo}
                </option>
              ))}
            </select>

            <select
              value={filtroDisciplina}
              onChange={(e) => {
                setFiltroDisciplina(e.target.value);
                setIndiceAtual(0);
              }}
              style={selectStyle}
            >
              <option value="PESO2">Foco Peso 2 (Matemática + Física)</option>
              <option value="Matemática">Somente Matemática</option>
              <option value="Física">Somente Física</option>
              <option value="TODAS">Prova Completa (Todas)</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className="btn btn-ghost"
              style={{ padding: '8px 12px', minHeight: 38 }}
              onClick={() => setMostrarRascunho((v) => !v)}
            >
              <IconCalc size={17} />
              <span>Rascunho</span>
            </button>

            <button
              className="btn btn-ghost"
              style={{ padding: '8px 12px', minHeight: 38, fontFamily: 'var(--font-mono)' }}
              onClick={() => setTimerAtivo((t) => !t)}
              title="Pausar/Retomar cronômetro"
            >
              <IconClock size={17} />
              <span>{formatarTempo(segundos)}</span>
            </button>
          </div>
        </div>
      </div>

      {mostrarRascunho && (
        <div className="glass-card" style={{ padding: 14, borderColor: 'var(--border-weld)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent-weld)', marginBottom: 6, fontWeight: 600 }}>
            Bloco de Rascunho para Cálculos (não apaga ao trocar de questão)
          </div>
          <textarea
            value={textoRascunho}
            onChange={(e) => setTextoRascunho(e.target.value)}
            placeholder="Anote aqui os dados do enunciado, fórmulas e conversões de unidades..."
            rows={4}
            style={{
              width: '100%',
              background: 'rgba(10, 14, 22, 0.85)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              padding: 10,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.88rem',
              resize: 'vertical'
            }}
          />
        </div>
      )}

      {!questaoAtual ? (
        <div className="glass-card">Nenhuma questão encontrada para este filtro.</div>
      ) : (
        <div className="grid-2col">
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <span className="badge badge-arc">
                  Questão {indiceAtual + 1} de {questoesFiltradas.length}
                </span>
                <span className="badge badge-neutral">
                  {questaoAtual.provaId} • Q{questaoAtual.numero}
                </span>
                {questaoAtual.pesoSoldagem === 2 && (
                  <span className="badge badge-peso2">PESO 2 SOLDAGEM</span>
                )}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                {questaoAtual.disciplina}
              </span>
            </div>

            {questaoAtual.textoApoio && (
              <div
                style={{
                  padding: 14,
                  background: 'rgba(11, 15, 23, 0.65)',
                  borderLeft: '3px solid var(--accent-arc)',
                  borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)'
                }}
              >
                {questaoAtual.textoApoio}
              </div>
            )}

            {questaoAtual.imagem && (
              <div style={{ textAlign: 'center', background: '#fff', padding: 10, borderRadius: 'var(--radius-md)' }}>
                <img
                  src={questaoAtual.imagem}
                  alt={`Figura da questão ${questaoAtual.numero}`}
                  style={{ maxWidth: '100%', maxHeight: 300, objectFit: 'contain' }}
                />
              </div>
            )}

            <p style={{ fontSize: '1rem', fontWeight: 500, lineHeight: 1.65 }}>
              {questaoAtual.enunciado}
            </p>

            {questaoAtual.topicos && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {questaoAtual.topicos.map((t, i) => (
                  <span key={i} className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(Object.entries(questaoAtual.alternativas) as [LetraAlternativa, string][]).map(
                ([letra, texto]) => {
                  let statusClass = '';
                  if (confirmada) {
                    if (letra === questaoAtual.gabarito) statusClass = 'correct';
                    else if (letra === alternativaSelecionada) statusClass = 'wrong';
                  } else if (alternativaSelecionada === letra) {
                    statusClass = 'selected';
                  }

                  return (
                    <button
                      key={letra}
                      className={`option-btn ${statusClass}`}
                      disabled={confirmada}
                      onClick={() => setAlternativaSelecionada(letra)}
                    >
                      <span className="option-letter">{letra}</span>
                      <span style={{ flex: 1, paddingTop: 3 }}>{texto}</span>
                      {confirmada && letra === questaoAtual.gabarito && <IconCheck size={20} />}
                      {confirmada &&
                        letra === alternativaSelecionada &&
                        letra !== questaoAtual.gabarito && <IconX size={20} />}
                    </button>
                  );
                }
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
                {!confirmada ? (
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={!alternativaSelecionada}
                    onClick={handleConfirmar}
                  >
                    Confirmar Resposta
                  </button>
                ) : (
                  <div
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      background:
                        alternativaSelecionada === questaoAtual.gabarito
                          ? 'var(--success-bg)'
                          : 'var(--danger-bg)',
                      border: `1px solid ${
                        alternativaSelecionada === questaoAtual.gabarito ? 'var(--success)' : 'var(--danger)'
                      }`,
                      fontWeight: 600,
                      fontSize: '0.9rem'
                    }}
                  >
                    {alternativaSelecionada === questaoAtual.gabarito
                      ? 'Resposta Correta! +25 XP (Peso 2)'
                      : `Incorreta. O gabarito oficial é a letra ${questaoAtual.gabarito}.`}
                  </div>
                )}

                <button
                  className="btn btn-weld"
                  onClick={handlePedirExplicacao}
                  disabled={carregandoIA}
                >
                  <IconBrain size={18} />
                  <span>{carregandoIA ? 'Montando passo a passo...' : 'Explicar do Zero (IA)'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  className="btn btn-ghost"
                  disabled={indiceAtual === 0}
                  onClick={() => setIndiceAtual((i) => Math.max(0, i - 1))}
                >
                  <IconArrowLeft size={18} />
                  <span>Anterior</span>
                </button>
                <button
                  className="btn btn-ghost"
                  disabled={indiceAtual >= questoesFiltradas.length - 1}
                  onClick={() => setIndiceAtual((i) => Math.min(questoesFiltradas.length - 1, i + 1))}
                >
                  <span>Próxima</span>
                  <IconArrowRight size={18} />
                </button>
              </div>
            </div>

            {explicacaoIA && (
              <div className="glass-card" style={{ borderColor: 'var(--border-accent)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, color: 'var(--accent-arc)' }}>
                  <IconBrain size={20} />
                  <strong>Tutoria Passo a Passo — Base & Resolução</strong>
                </div>
                <MarkdownRenderer content={explicacaoIA} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
