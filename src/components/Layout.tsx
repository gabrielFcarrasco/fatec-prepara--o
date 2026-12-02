import React from 'react';
import type { AbaNavegacao } from '../types/fatec';
import {
  IconWeldTorch,
  IconDashboard,
  IconExam,
  IconArena,
  IconBase,
  IconBrain,
  type IconProps
} from './Icons.tsx';

interface NavItem {
  id: AbaNavegacao;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<IconProps>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Painel', shortLabel: 'Início', icon: IconDashboard },
  { id: 'simulado', label: 'Simulados Oficiais', shortLabel: 'Provas', icon: IconExam },
  { id: 'arena', label: 'Desafio Peso 2', shortLabel: 'Arena', icon: IconArena },
  { id: 'base', label: 'Base & Fórmulas', shortLabel: 'Base', icon: IconBase },
  { id: 'tutor', label: 'Gerador IA', shortLabel: 'IA', icon: IconBrain }
];

interface LayoutProps {
  activeTab: AbaNavegacao;
  onChangeTab: (tab: AbaNavegacao) => void;
  xp: number;
  children: React.ReactNode;
}

export default function Layout({ activeTab, onChangeTab, xp, children }: LayoutProps) {
  const nivel = Math.floor(xp / 250) + 1;

  return (
    <div className="app-shell">
      <aside className="sidebar-desktop">
        <div>
          <div className="brand-header">
            <div className="brand-logo">
              <IconWeldTorch size={22} />
            </div>
            <div>
              <div className="brand-title">FATEC PREP</div>
              <div className="brand-sub">SOLDAGEM // PESO 2</div>
            </div>
          </div>

          <nav className="nav-list" aria-label="Navegação Principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => onChangeTab(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="glass-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 6 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Nível Técnico {nivel}</span>
            <span style={{ color: 'var(--accent-weld)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
              {xp} XP
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${((xp % 250) / 250) * 100}%` }} />
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 8 }}>
            Matemática & Física valem 2x na classificação.
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-logo" style={{ width: 34, height: 34 }}>
              <IconWeldTorch size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>FATEC SOLDAGEM</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--accent-weld)', fontFamily: 'var(--font-mono)' }}>
                NÍVEL {nivel} • {xp} XP
              </div>
            </div>
          </div>
          <span className="badge badge-peso2">MAT + FÍS 2X</span>
        </header>

        {children}
      </main>

      <nav className="bottom-nav-mobile" aria-label="Navegação Mobile">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`mobile-nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onChangeTab(item.id)}
            >
              <Icon size={20} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
