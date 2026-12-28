import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { fetchModels } from '../api';

function ConfusionMatrix({ cm, name }) {
  if (!cm) return null;
  const [[tn, fp], [fn, tp]] = cm;
  const total = tn + fp + fn + tp;
  const cells = [
    { label: 'True Neg',  value: tn, pct: (tn/total*100).toFixed(1), bg: '#d1fae5', c: '#065f46' },
    { label: 'False Pos', value: fp, pct: (fp/total*100).toFixed(1), bg: '#fee2e2', c: '#991b1b' },
    { label: 'False Neg', value: fn, pct: (fn/total*100).toFixed(1), bg: '#fee2e2', c: '#991b1b' },
    { label: 'True Pos',  value: tp, pct: (tp/total*100).toFixed(1), bg: '#d1fae5', c: '#065f46' },
  ];
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {cells.map((cell, i) => (
          <div key={i} style={{
            background: cell.bg, borderRadius: 8,
            padding: '10px 8px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 20, fontWeight: 700, color: cell.c, margin: 0 }}>{cell.value}</p>
            <p style={{ fontSize: 10, color: cell.c, margin: '2px 0 0' }}>{cell.label}</p>
            <p style={{ fontSize: 10, color: cell.c, margin: 0 }}>{cell.pct}%</p>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: '#9ca3af' }}>
        <span>← Predicted Benign / Malignant →</span>
      </div>
    </div>
  );
}

function MetricBadge({ label, value, color }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ fontSize: 16, fontWeight: 700, color, margin: 0 }}>{value}%</p>
      <p style={{ fontSize: 10, color: '#9ca3af', margin: '2px 0 0' }}>{label}</p>
    </div>
  );
}

export default function Models() {
  const [models, setModels] = useState(null);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchModels()
      .then(setModels)
      .catch(() => setError('Could not load models. The server may be waking up. Wait a minute, then refresh.'));
  }, []);

  if (error)   return <div className="error-state">{error}</div>;
  if (!models) return <div className="loading-state"><div className="spinner" /><p>Training classifiers…</p></div>;

  const barData = models.map(m => ({ name: m.name.replace(' ', '\n'), acc: m.accuracy, color: m.color }));
  const sel = models[selected];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Model comparison</h1>
        <p className="page-subtitle">5 classifiers trained on 80% of the dataset, evaluated on 20% hold-out</p>
      </div>

      {/* Accuracy bar chart */}
      <div className="card">
        <p className="card-title">Classifier accuracy (%)</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
            <YAxis domain={[85, 100]} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => [`${v}%`, 'Accuracy']} />
            <Bar dataKey="acc" radius={[6, 6, 0, 0]} label={{ position: 'top', fontSize: 11 }}>
              {barData.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Horizontal accuracy ranking */}
      <div className="card">
        <p className="card-title">Ranked accuracy</p>
        {[...models].sort((a, b) => b.accuracy - a.accuracy).map((m, i) => (
          <div key={m.name} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 0', borderBottom: i < models.length - 1 ? '1px solid #f0f0f0' : 'none',
          }}>
            <span style={{ width: 20, fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>#{i+1}</span>
            <span style={{ width: 160, fontSize: 13, fontWeight: 500 }}>{m.name}</span>
            <div style={{ flex: 1, background: '#f3f4f6', borderRadius: 4, height: 10, overflow: 'hidden' }}>
              <div style={{ width: `${((m.accuracy - 85) / 15) * 100}%`, height: '100%', background: m.color, borderRadius: 4 }} />
            </div>
            <span style={{ width: 50, fontWeight: 700, color: m.color, textAlign: 'right' }}>{m.accuracy}%</span>
          </div>
        ))}
      </div>

      {/* Per-model detail */}
      <div className="card">
        <p className="card-title">Detailed breakdown — click a model</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {models.map((m, i) => (
            <button key={m.name} onClick={() => setSelected(i)} style={{
              padding: '6px 14px', borderRadius: 20,
              border: `2px solid ${selected === i ? m.color : '#e2e4e9'}`,
              background: selected === i ? m.color : '#fff',
              color: selected === i ? '#fff' : '#374151',
              fontSize: 12, fontWeight: 500, transition: 'all 0.15s',
            }}>{m.name}</button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Confusion matrix */}
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 10 }}>CONFUSION MATRIX</p>
            <ConfusionMatrix cm={sel.confusion_matrix} name={sel.name} />
          </div>

          {/* Metrics */}
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 10 }}>METRICS</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <MetricBadge label="Precision (B)" value={sel.precision_benign}    color="#1baf7a" />
              <MetricBadge label="Recall (B)"    value={sel.recall_benign}       color="#1baf7a" />
              <MetricBadge label="Precision (M)" value={sel.precision_malignant} color="#e34948" />
              <MetricBadge label="Recall (M)"    value={sel.recall_malignant}    color="#e34948" />
            </div>
            <div style={{
              marginTop: 16, padding: '12px 16px', borderRadius: 8,
              background: `${sel.color}18`, border: `1px solid ${sel.color}44`,
            }}>
              <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 2px' }}>Overall accuracy</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: sel.color, margin: 0 }}>{sel.accuracy}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
