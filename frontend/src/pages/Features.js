import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, ScatterChart,
  Scatter, ZAxis,
} from 'recharts';
import { fetchFeatures, fetchCorrelation } from '../api';

export default function Features() {
  const [features, setFeatures] = useState(null);
  const [corr, setCorr]         = useState(null);
  const [error, setError]       = useState(null);

  useEffect(() => {
    Promise.all([fetchFeatures(), fetchCorrelation()])
      .then(([f, c]) => { setFeatures(f); setCorr(c); })
      .catch(() => setError('Could not load features. The server may be waking up. Wait a minute, then refresh.'));
  }, []);

  if (error)              return <div className="error-state">{error}</div>;
  if (!features || !corr) return <div className="loading-state"><div className="spinner" /><p>Analysing features…</p></div>;

  const top10 = features.slice(0, 10);

  // Colour by importance quartile
  const getColor = (imp) => {
    if (imp > 10) return '#2a78d6';
    if (imp > 5)  return '#1baf7a';
    if (imp > 2)  return '#eda100';
    return '#9ca3af';
  };

  // Correlation heat-cell colour
  const heatColor = (v) => {
    const abs = Math.abs(v);
    if (abs > 0.9)  return { bg: '#1e3a5f', text: '#bfdbfe' };
    if (abs > 0.75) return { bg: '#1d4ed8', text: '#dbeafe' };
    if (abs > 0.5)  return { bg: '#3b82f6', text: '#eff6ff' };
    if (abs > 0.25) return { bg: '#93c5fd', text: '#1e3a5f' };
    return { bg: '#f0f9ff', text: '#374151' };
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Feature analysis</h1>
        <p className="page-subtitle">Random Forest importances + pairwise correlations for top features</p>
      </div>

      {/* Feature importance bar chart */}
      <div className="card">
        <p className="card-title">Top 10 features by importance (Random Forest)</p>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={top10}
            layout="vertical"
            margin={{ top: 0, right: 40, left: 160, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `${v.toFixed(1)}%`} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={160} />
            <Tooltip formatter={v => [`${v.toFixed(2)}%`, 'Importance']} />
            <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
              {top10.map((d, i) => <Cell key={i} fill={getColor(d.importance)} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="legend" style={{ marginTop: 12 }}>
          {[['#2a78d6', '>10% importance'], ['#1baf7a', '5–10%'], ['#eda100', '2–5%'], ['#9ca3af', '<2%']].map(([c, l]) => (
            <div key={l} className="legend-item">
              <div className="legend-dot" style={{ background: c }} />{l}
            </div>
          ))}
        </div>
      </div>

      {/* Correlation table */}
      <div className="card">
        <p className="card-title">Correlation with diagnosis (top 10)</p>
        {features.slice(0, 10).map((f) => (
          <div key={f.name} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '8px 0', borderBottom: '1px solid #f8f8f8',
          }}>
            <span style={{ width: 200, fontSize: 12 }}>{f.name}</span>
            <div style={{ flex: 1, background: '#f3f4f6', borderRadius: 4, height: 8, overflow: 'hidden' }}>
              <div style={{
                width: `${f.correlation * 100}%`, height: '100%',
                background: f.correlation > 0.75 ? '#2a78d6' : '#1baf7a', borderRadius: 4,
              }} />
            </div>
            <span style={{
              width: 48, textAlign: 'right', fontSize: 12, fontWeight: 600,
              color: f.correlation > 0.75 ? '#2a78d6' : '#1baf7a',
            }}>{f.correlation.toFixed(3)}</span>
            {f.correlation > 0.75 && (
              <span style={{
                fontSize: 10, background: '#dbeafe', color: '#1d4ed8',
                padding: '2px 6px', borderRadius: 12,
              }}>High</span>
            )}
          </div>
        ))}
      </div>

      {/* Correlation heatmap */}
      <div className="card">
        <p className="card-title">Pairwise correlation heatmap (top 6 features + diagnosis)</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'separate', borderSpacing: 3, fontSize: 11 }}>
            <thead>
              <tr>
                <th style={{ width: 100 }}></th>
                {corr.labels.map(l => (
                  <th key={l} style={{
                    padding: '4px 6px', fontWeight: 600, color: '#6b7280',
                    maxWidth: 70, overflow: 'hidden', textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap', textAlign: 'center',
                  }}>{l.split(' ').slice(-1)[0]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {corr.matrix.map((row, ri) => (
                <tr key={ri}>
                  <td style={{
                    padding: '4px 8px 4px 0', fontWeight: 600,
                    color: '#6b7280', fontSize: 11, whiteSpace: 'nowrap',
                    textAlign: 'right',
                  }}>
                    {corr.labels[ri].split(' ').slice(-1)[0]}
                  </td>
                  {row.map((val, ci) => {
                    const { bg, text } = heatColor(val);
                    return (
                      <td key={ci} style={{
                        background: bg, color: text,
                        padding: '8px 6px', borderRadius: 4,
                        textAlign: 'center', fontWeight: Math.abs(val) > 0.75 ? 700 : 400,
                        minWidth: 52,
                      }}>
                        {val.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="legend" style={{ marginTop: 14 }}>
          {[['#1e3a5f', '>0.9'], ['#1d4ed8', '0.75–0.9'], ['#3b82f6', '0.5–0.75'],
            ['#93c5fd', '0.25–0.5'], ['#f0f9ff', '<0.25']].map(([c, l]) => (
            <div key={l} className="legend-item">
              <div className="legend-dot" style={{ background: c, border: '1px solid #e2e4e9' }} />
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
