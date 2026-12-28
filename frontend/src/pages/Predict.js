import React, { useEffect, useState } from 'react';
import { fetchRanges, postPredict } from '../api';

const SLIDER_FEATURES = [
  'mean radius', 'mean texture', 'mean perimeter', 'mean area',
  'mean smoothness', 'mean concavity', 'mean concave points',
  'mean symmetry', 'worst radius', 'worst perimeter',
  'worst area', 'worst concave points',
];

function Slider({ name, info, value, onChange }) {
  if (!info) return null;
  const pct = ((value - info.min) / (info.max - info.min)) * 100;
  return (
    <div style={{ padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>{name}</label>
        <span style={{
          fontSize: 12, fontWeight: 700, color: '#2a78d6',
          background: '#dbeafe', padding: '1px 8px', borderRadius: 12,
        }}>{parseFloat(value).toFixed(3)}</span>
      </div>
      <input
        type="range"
        min={info.min}
        max={info.max}
        step={(info.max - info.min) / 200}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', accentColor: '#2a78d6' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#9ca3af', marginTop: 2 }}>
        <span>{info.min.toFixed(2)}</span>
        <span>mean: {info.mean.toFixed(2)}</span>
        <span>{info.max.toFixed(2)}</span>
      </div>
    </div>
  );
}

export default function Predict() {
  const [ranges, setRanges]       = useState(null);
  const [values, setValues]       = useState({});
  const [result, setResult]       = useState(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);

  useEffect(() => {
    fetchRanges()
      .then(r => {
        setRanges(r);
        // Initialise sliders to dataset means
        const init = {};
        SLIDER_FEATURES.forEach(f => { if (r[f]) init[f] = r[f].mean; });
        setValues(init);
      })
      .catch(() => setError('Could not load feature ranges. The server may be waking up. Wait a minute, then refresh.'));
  }, []);

  const handlePredict = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await postPredict(values);
      setResult(res);
    } catch {
      setError('Prediction failed. Check the backend server.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (!ranges) return;
    const init = {};
    SLIDER_FEATURES.forEach(f => { if (ranges[f]) init[f] = ranges[f].mean; });
    setValues(init);
    setResult(null);
  };

  if (error && !ranges) return <div className="error-state">{error}</div>;
  if (!ranges)          return <div className="loading-state"><div className="spinner" /><p>Loading feature ranges…</p></div>;

  const isMalignant = result?.prediction === 'Malignant';
  const isUncertain = Number(result?.confidence) < 70;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Predict diagnosis</h1>
        <p className="page-subtitle">Adjust cell nucleus measurements — the Random Forest model predicts in real time</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
        {/* Left — sliders */}
        <div className="card">
          <p className="card-title">Cell nucleus measurements</p>
          {SLIDER_FEATURES.map(f => (
            <Slider
              key={f}
              name={f}
              info={ranges[f]}
              value={values[f] ?? ranges[f]?.mean ?? 0}
              onChange={v => setValues(prev => ({ ...prev, [f]: v }))}
            />
          ))}

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button
              onClick={handlePredict}
              disabled={loading}
              style={{
                flex: 1, padding: '11px 0',
                background: loading ? '#9ca3af' : '#2a78d6',
                color: '#fff', border: 'none', borderRadius: 8,
                fontSize: 14, fontWeight: 600,
                transition: 'background 0.15s',
              }}
            >
              {loading ? 'Running model…' : 'Run prediction'}
            </button>
            <button
              onClick={handleReset}
              style={{
                padding: '11px 18px', border: '1px solid #e2e4e9',
                borderRadius: 8, background: '#fff',
                color: '#374151', fontSize: 14,
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Right — result panel */}
        <div>
          {/* Result card */}
          {result ? (
            <div style={{
              background: isUncertain ? '#fffbeb' : isMalignant ? '#fef2f2' : '#f0fdf4',
              border: `2px solid ${isUncertain ? '#fde68a' : isMalignant ? '#fecaca' : '#bbf7d0'}`,
              borderRadius: 12, padding: 24, marginBottom: 16,
            }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>PREDICTION</p>
              <p style={{
                fontSize: 32, fontWeight: 700,
                color: isUncertain ? '#b45309' : isMalignant ? '#dc2626' : '#16a34a',
                margin: '0 0 4px',
              }}>
                {isUncertain ? '🟡 Uncertain' : (isMalignant ? '🔴 ' : '🟢 ') + result.prediction}
              </p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>
                Confidence: <strong style={{ color: '#111' }}>{result.confidence}%</strong>
              </p>

              {/* Probability bars */}
              <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 8 }}>PROBABILITY BREAKDOWN</p>
              {[
                { label: 'Benign', value: result.prob_benign,    color: '#1baf7a' },
                { label: 'Malignant', value: result.prob_malignant, color: '#e34948' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span>{label}</span>
                    <span style={{ fontWeight: 700, color }}>{value}%</span>
                  </div>
                  <div style={{ background: '#f3f4f6', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                    <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: 4 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              background: '#f9fafb', border: '2px dashed #e2e4e9',
              borderRadius: 12, padding: 32, textAlign: 'center',
              color: '#9ca3af', marginBottom: 16,
            }}>
              <p style={{ fontSize: 32, margin: '0 0 8px' }}>◈</p>
              <p style={{ fontSize: 13 }}>Adjust the sliders and click <strong>"Run prediction"</strong> to see the result</p>
            </div>
          )}

          {/* How it works */}
          <div className="card">
            <p className="card-title">How it works</p>
            <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.8 }}>
              <p style={{ marginBottom: 8 }}>
                A <strong style={{ color: '#374151' }}>Random Forest</strong> with 100 decision trees
                is trained on 80% of the 569-sample Wisconsin dataset.
              </p>
              <p style={{ marginBottom: 8 }}>
                Each feature value is standardised via <code style={{ background: '#f3f4f6', padding: '1px 4px', borderRadius: 3 }}>StandardScaler</code>,
                then passed through all 100 trees. The majority vote determines the final class.
              </p>
              <p>
                Test-set accuracy: <strong style={{ color: '#2a78d6' }}>97.4%</strong> &nbsp;|&nbsp;
                Sensitivity: <strong style={{ color: '#1baf7a' }}>97.6%</strong>
              </p>
            </div>

            <div style={{ marginTop: 14, padding: '10px 14px', background: '#fffbeb', borderRadius: 8, border: '1px solid #fef3c7' }}>
              <p style={{ fontSize: 11, color: '#92400e', margin: 0 }}>
                ⚠️ This is a demonstration tool only. Do not use for clinical decisions.
              </p>
            </div>
          </div>

          {/* Current input summary */}
          <div className="card">
            <p className="card-title">Selected values (top 6)</p>
            {SLIDER_FEATURES.slice(0, 6).map(f => (
              <div key={f} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '5px 0', borderBottom: '1px solid #f8f8f8',
                fontSize: 12,
              }}>
                <span style={{ color: '#6b7280' }}>{f}</span>
                <span style={{ fontWeight: 600 }}>{(values[f] ?? 0).toFixed(3)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
