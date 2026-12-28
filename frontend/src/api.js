import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const fetchStats       = ()       => api.get('/stats/').then(r => r.data);
export const fetchModels      = ()       => api.get('/models/').then(r => r.data);
export const fetchFeatures    = ()       => api.get('/features/').then(r => r.data);
export const fetchCorrelation = ()       => api.get('/correlation/').then(r => r.data);
export const fetchRanges      = ()       => api.get('/ranges/').then(r => r.data);
export const postPredict      = (feats)  => api.post('/predict/', { features: feats }).then(r => r.data);
