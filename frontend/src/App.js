import React, { useState } from 'react';
import Overview    from './pages/Overview';
import Models      from './pages/Models';
import Features    from './pages/Features';
import Predict     from './pages/Predict';
import './App.css';

const NAV = [
  { id: 'overview', label: 'Overview',          icon: '◎' },
  { id: 'models',   label: 'Model Comparison',  icon: '⬡' },
  { id: 'features', label: 'Feature Analysis',  icon: '≋' },
  { id: 'predict',  label: 'Predict Diagnosis', icon: '◈' },
];

export default function App() {
  const [tab, setTab] = useState('overview');

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">⬡</span>
          <div>
            <p className="brand-title">BC Diagnostic</p>
            <p className="brand-sub">ML Dashboard</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button
              key={n.id}
              className={`nav-item ${tab === n.id ? 'active' : ''}`}
              onClick={() => setTab(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>Wisconsin Diagnostic</p>
          <p>Breast Cancer Dataset</p>
          <p style={{ marginTop: 4, color: '#6b7280' }}>569 samples · 30 features</p>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="main-content">
        {tab === 'overview'  && <Overview />}
        {tab === 'models'    && <Models />}
        {tab === 'features'  && <Features />}
        {tab === 'predict'   && <Predict />}
      </main>
    </div>
  );
}
