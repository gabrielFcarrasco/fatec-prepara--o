import React, { useRef, useState } from 'react';

interface BackupBarProps {
  ultimaAtualizacao: string;
  totalRespondidas: number;
  onExportar: () => void;
  onImportar: (arquivo: File) => Promise<void>;
}

export default function BackupBar({
  ultimaAtualizacao,
  totalRespondidas,
  onExportar,
  onImportar,
}: BackupBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mensagem, setMensagem] = useState<string>('');

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImportar(file);
      setMensagem('Progresso restaurado com sucesso.');
    } catch {
      setMensagem('Arquivo inválido.');
    } finally {
      e.target.value = '';
      setTimeout(() => setMensagem(''), 3500);
    }
  }

  const dataFormatada = new Date(ultimaAtualizacao).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className="glass-card"
      style={{
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        fontSize: '0.78rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
        <span>Salvo automaticamente ({totalRespondidas} q.)</span>
        <span style={{ fontFamily: 'var(--font-mono)' }}>{dataFormatada}</span>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ flex: 1, padding: '6px 10px', minHeight: 34, fontSize: '0.78rem' }}
          onClick={onExportar}
        >
          Exportar Backup
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          style={{ flex: 1, padding: '6px 10px', minHeight: 34, fontSize: '0.78rem' }}
          onClick={() => inputRef.current?.click()}
        >
          Restaurar
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="application/json"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      {mensagem && (
        <span style={{ color: 'var(--accent-arc-hover)', fontWeight: 600 }}>{mensagem}</span>
      )}
    </div>
  );
}