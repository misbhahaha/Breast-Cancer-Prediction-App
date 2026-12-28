import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend,
} from 'recharts';
import { fetchStats } from '../api';

const COLORS = { benign: '#1baf7a', malignant: '#e34948' };

export default function Overview() {
  const [stats, setStats]   = useState(null);
  const [error, setError]   = useState(null);

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch(() => setError('Could not load stats. The server may be waking up. Wait a minute, then refresh.'));
  }, []);

  if (error)  return <div className="error-state">{error}</div>;
  if (!stats) return <div className="loading-state"><div className="spinner" /><p>Loading dataset…</p></div>;

  const barData = [
    { name: 'Benign (B)',    value: stats.benign,    fill: COLORS.benign },
    { name: 'Malignant (M)', value: stats.malignant, fill: COLORS.malignant },
  ];

  const pieData = [
    { name: 'Benign',    value: stats.benign },
    { name: 'Malignant', value: stats.malignant },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dataset overview</h1>
        <p className="page-subtitle">Wisconsin Diagnostic Breast Cancer — UCI / sklearn built-in loader</p>
      </div>

      {/* Metrics */}
      <div className="metric-grid">
        <div className="metric-card">
          <p className="metric-label">Total samples</p>
          <p className="metric-value">{stats.total}</p>
        </div>
        <div className="metric-card">
          <p className="metric-label">Benign</p>
          <p className="metric-value" style={{ color: COLORS.benign }}>{stats.benign}</p>
          <p className="metric-sub">{((stats.benign / stats.total) * 100).toFixed(1)}%</p>
        </div>
        <div className="metric-card">
          <p className="metric-label">Malignant</p>
          <p className="metric-value" style={{ color: COLORS.malignant }}>{stats.malignant}</p>
          <p className="metric-sub">{((stats.malignant / stats.total) * 100).toFixed(1)}%</p>
        </div>
        <div className="metric-card">
          <p className="metric-label">Features</p>
          <p className="metric-value">{stats.features}</p>
        </div>
        <div className="metric-card">
          <p className="metric-label">Train / Test</p>
          <p className="metric-value" style={{ fontSize: 18 }}>80 / 20</p>
          <p className="metric-sub">stratified split</p>
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <p className="card-title">Diagnosis distribution</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => [v, 'Samples']} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {barData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <p className="card-title">Class ratio</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                labelLine={false}
              >
                <Cell fill={COLORS.benign} />
                <Cell fill={COLORS.malignant} />
              </Pie>
              <Tooltip formatter={(v) => [v, 'Samples']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feature list */}
      <div className="card">
        <p className="card-title">All 30 features</p>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '6px 20px',
        }}>
          {stats.feature_names.map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 0', borderBottom: '1px solid #f0f0f0',
              fontSize: 12,
            }}>
              <span style={{
                width: 20, height: 20, borderRadius: 4,
                background: i < 10 ? '#dbeafe' : i < 20 ? '#d1fae5' : '#fef3c7',
                color:      i < 10 ? '#1d4ed8' : i < 20 ? '#065f46' : '#92400e',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 600, flexShrink: 0,
              }}>
                {i < 10 ? 'M' : i < 20 ? 'S' : 'W'}
              </span>
              {f}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 14 }} className="legend">
          {[['M', '#dbeafe', '#1d4ed8', 'Mean (features 1–10)'],
            ['S', '#d1fae5', '#065f46', 'Std error (features 11–20)'],
            ['W', '#fef3c7', '#92400e', 'Worst (features 21–30)']].map(([l, bg, c, txt]) => (
            <div key={l} className="legend-item">
              <span style={{ width: 18, height: 18, borderRadius: 3, background: bg, color: c,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 700 }}>{l}</span>
              {txt}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
