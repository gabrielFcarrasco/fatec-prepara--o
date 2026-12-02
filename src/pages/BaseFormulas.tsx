import React, { useState } from 'react';
import { IconBase, IconCalc } from '../components/Icons.tsx';

interface ItemFormula {
  titulo: string;
  formula: string;
  explicacao: string;
  exemplo: string;
}

interface ModuloBase {
  categoria: string;
  itens: ItemFormula[];
}

const MODULOS_BASE: ModuloBase[] = [
  {
    categoria: 'Matemática — Alicerce',
    itens: [
      {
        titulo: 'Porcentagem & Regra de Três',
        formula: 'Parte = (Taxa / 100) × Total',
        explicacao: 'Presente em quase todas as provas da Fatec. Antes de multiplicar cruzado, verifique se as grandezas são diretamente ou inversamente proporcionais.',
        exemplo: 'Aumentar 15% é multiplicar por 1,15. Descontar 20% é multiplicar por 0,80.'
      },
      {
        titulo: 'Geometria Espacial (Cilindro e Esfera)',
        formula: 'V_cilindro = π · r² · h   |   V_esfera = (4/3) · π · r³',
        explicacao: 'A Fatec costuma pedir para aproximar π = 3 ou 3,14 e usar o raio (metade do diâmetro!). Sempre cheque se o enunciado deu o diâmetro ou o raio.',
        exemplo: 'Tanque cilíndrico de diâmetro 2 m tem raio r = 1 m.'
      },
      {
        titulo: 'Função do 2º Grau (Parábola)',
        formula: 'f(x) = a·x² + b·x + c   |   x_v = -b / (2a)',
        explicacao: 'As raízes são onde a curva corta o eixo x (altura = 0). O vértice (x_v, y_v) indica o ponto de altura máxima ou custo mínimo.',
        exemplo: 'Se a < 0, a concavidade é para baixo (trajetória de projétil).'
      }
    ]
  },
  {
    categoria: 'Física — Alicerce Peso 2',
    itens: [
      {
        titulo: 'Cinemática & Conversão de Velocidade',
        formula: 'v = Δs / Δt   |   km/h ÷ 3,6 = m/s',
        explicacao: 'Nunca misture metros com quilômetros ou segundos com horas na mesma equação.',
        exemplo: '30 m/s × 3,6 = 108 km/h.'
      },
      {
        titulo: 'Potência Elétrica e Consumo (kWh)',
        formula: 'P = U · i   |   E = P(kW) · Δt(h)',
        explicacao: 'Essencial tanto para a prova quanto para máquinas de solda. Divida a potência em Watts por 1000 para obter kW antes de multiplicar pelas horas.',
        exemplo: '220 V × 50 A = 11.000 W = 11 kW.'
      },
      {
        titulo: 'Calorimetria Sensível',
        formula: 'Q = m · c · Δθ',
        explicacao: 'Calcula a quantidade de calor necessária para aquecer uma peça metálica ou líquido sem mudar de estado físico.',
        exemplo: 'Δθ = Temperatura Final - Temperatura Inicial.'
      }
    ]
  }
];

const inputStyle: React.CSSProperties = {
  background: 'rgba(10, 14, 23, 0.9)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-primary)',
  padding: '8px 12px',
  fontFamily: 'var(--font-mono)',
  fontSize: '0.95rem',
  width: 110
};

export default function BaseFormulas() {
  const [kmh, setKmh] = useState<string>('108');
  const [tensao, setTensao] = useState<string>('220');
  const [corrente, setCorrente] = useState<string>('50');

  const msCalculado = kmh && !Number.isNaN(parseFloat(kmh)) ? (parseFloat(kmh) / 3.6).toFixed(2) : '0';
  const potenciaKw =
    tensao && corrente && !Number.isNaN(parseFloat(tensao)) && !Number.isNaN(parseFloat(corrente))
      ? ((parseFloat(tensao) * parseFloat(corrente)) / 1000).toFixed(2)
      : '0';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <IconBase size={22} />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Nivelamento de Base & Conversores</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Consulte as relações fundamentais que sustentam as questões de Peso 2 e teste conversões rápidas.
        </p>
      </div>

      <div className="grid-2col">
        <div className="glass-card" style={{ borderColor: 'var(--border-accent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, color: 'var(--accent-arc)' }}>
            <IconCalc size={18} />
            <strong>Conversor Rápido: km/h para m/s</strong>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="number"
              value={kmh}
              onChange={(e) => setKmh(e.target.value)}
              style={inputStyle}
              aria-label="Velocidade em km/h"
            />
            <span style={{ color: 'var(--text-secondary)' }}>km/h ÷ 3,6 =</span>
            <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', color: 'var(--accent-weld)' }}>
              {msCalculado} m/s
            </strong>
          </div>
        </div>

        <div className="glass-card" style={{ borderColor: 'var(--border-weld)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, color: 'var(--accent-weld)' }}>
            <IconCalc size={18} />
            <strong>Simulador de Potência Elétrica (P = U · i)</strong>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="number"
              value={tensao}
              onChange={(e) => setTensao(e.target.value)}
              style={{ ...inputStyle, width: 90 }}
              aria-label="Tensão em Volts"
            />
            <span>V ×</span>
            <input
              type="number"
              value={corrente}
              onChange={(e) => setCorrente(e.target.value)}
              style={{ ...inputStyle, width: 90 }}
              aria-label="Corrente em Amperes"
            />
            <span>A =</span>
            <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', color: 'var(--accent-arc)' }}>
              {potenciaKw} kW
            </strong>
          </div>
        </div>
      </div>

      {MODULOS_BASE.map((mod, idx) => (
        <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--accent-arc)' }}>{mod.categoria}</h2>
          <div className="grid-2col">
            {mod.itens.map((item, i) => (
              <div key={i} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ fontSize: '1rem' }}>{item.titulo}</strong>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    background: 'rgba(10, 14, 23, 0.85)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--accent-weld)',
                    fontSize: '0.88rem'
                  }}
                >
                  {item.formula}
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.explicacao}</p>
                <div style={{ fontSize: '0.82rem', color: 'var(--accent-arc)' }}>
                  Exemplo: {item.exemplo}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
