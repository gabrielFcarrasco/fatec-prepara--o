import React, { useState } from 'react';
import { gerarSimuladoOuDesafioIA, hasApiKey } from '../services/geminiTutor.ts';
import type { ProgressoUsuario, QuestaoEnriquecida } from '../types/fatec';
import { IconBrain, IconSpark, IconArrowRight } from '../components/Icons.tsx';

interface GeradorIAProps {
  progresso: ProgressoUsuario;
  onAdicionarQuestoesIA: (novasQuestoes: QuestaoEnriquecida[]) => void;
}

export default function GeradorIA({ progresso, onAdicionarQuestoesIA }: GeradorIAProps) {
  const [foco, setFoco] = useState<string>('Matemática Básica: Porcentagem, Regra de Três e Geometria');
  const [gerando, setGerando] = useState<boolean>(false);
  const [ultimoPacote, setUltimoPacote] = useState<{ titulo: string; quantidade: number } | null>(null);
  const [erro, setErro] = useState<string>('');

  async function handleGerar() {
    setGerando(true);
    setErro('');
    try {
      const errosIds = Object.keys(progresso.respostas || {}).filter(
        (uid) => !progresso.respostas[uid]?.acertou
      );
      const topicosErro = errosIds.flatMap((uid) => progresso.respostas[uid]?.topicos || []);

      const pacote = await gerarSimuladoOuDesafioIA(topicosErro, foco);
      if (pacote && Array.isArray(pacote.questoes)) {
        const formatadas: QuestaoEnriquecida[] = pacote.questoes.map((q, idx) => ({
          ...q,
          pesoSoldagem: 2,
          provaId: 'IA-CUSTOM',
          provaTitulo: pacote.titulo || 'Simulado Personalizado IA',
          uid: `ia-${Date.now()}-${idx}`
        }));
        setUltimoPacote({ titulo: pacote.titulo, quantidade: formatadas.length });
        onAdicionarQuestoesIA(formatadas);
      }
    } catch {
      setErro('Não foi possível gerar as questões agora. Confira sua chave VITE_GEMINI_API_KEY no arquivo .env.');
    } finally {
      setGerando(false);
    }
  }

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="glass-card" style={{ borderColor: 'var(--border-accent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <IconBrain size={24} />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Fábrica de Simulados Inéditos (Gemini IA)</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 16 }}>
          A inteligência artificial lê a estrutura dos JSONs das provas da Fatec e seus erros recentes para gerar questões inéditas no mesmo estilo da banca FAT, focadas em consolidar sua base.
        </p>

        {!hasApiKey() && (
          <div
            style={{
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-weld-glow)',
              border: '1px solid var(--border-weld)',
              color: 'var(--accent-weld)',
              fontSize: '0.85rem',
              marginBottom: 16
            }}
          >
            Aviso: Crie o arquivo <code>.env</code> na raiz com <code>VITE_GEMINI_API_KEY=sua_chave</code> para habilitar a geração.
          </div>
        )}

        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
          Escolha o foco do treino inédito:
        </label>
        <select
          value={foco}
          onChange={(e) => setFoco(e.target.value)}
          style={{
            width: '100%',
            background: 'rgba(10, 14, 23, 0.9)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '12px',
            fontSize: '0.92rem',
            marginBottom: 16
          }}
        >
          <option value="Matemática Básica: Porcentagem, Regra de Três e Geometria">
            Matemática Básica: Porcentagem, Regra de Três e Geometria
          </option>
          <option value="Física Básica: Cinemática, Conversão de Unidades e Energia">
            Física Básica: Cinemática, Conversão de Unidades e Energia
          </option>
          <option value="Física Aplicada: Eletricidade (P=U·i) e Calorimetria">
            Física Aplicada: Eletricidade (P=U·i) e Calorimetria
          </option>
          <option value="Revisão Mista Peso 2 baseada nos meus erros recentes">
            Revisão Mista Peso 2 baseada nos meus erros recentes
          </option>
        </select>

        <button className="btn btn-weld" onClick={handleGerar} disabled={gerando} style={{ width: '100%' }}>
          <IconSpark size={18} />
          <span>{gerando ? 'Gerando questões no padrão Fatec...' : 'Gerar Novo Mini-Simulado IA'}</span>
        </button>

        {erro && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: '0.88rem' }}>{erro}</p>}

        {ultimoPacote && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 'var(--radius-md)',
              background: 'var(--success-bg)',
              border: '1px solid var(--success)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12
            }}
          >
            <div>
              <strong>{ultimoPacote.titulo}</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {ultimoPacote.quantidade} questões adicionadas ao topo da aba Simulados.
              </div>
            </div>
            <IconArrowRight size={20} />
          </div>
        )}
      </div>
    </div>
  );
}
