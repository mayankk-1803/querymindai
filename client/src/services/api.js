import axios from 'axios';

// Vite environment variables loading. Mode check.
console.log("MODE:", import.meta.env.MODE);
console.log("API URL:", import.meta.env.VITE_API_URL);

// Base API URL configuration - strictly fallback to Render production backend if in production mode
const API_URL = import.meta.env.VITE_API_URL || 
                (import.meta.env.MODE === 'production' 
                  ? 'https://querymindai-server.onrender.com/api' 
                  : 'http://localhost:5000/api');

// Create a centralized axios instance
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

console.log("Axios Base URL:", api.defaults.baseURL);

// Request interceptor for token attachment and logging
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('qm_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Debug log final request URL and method (Phase 7)
  const fullUrl = `${config.baseURL || ''}${config.url}`;
  console.log(`[API Request] ${config.method.toUpperCase()} ${fullUrl}`);
  if (config.data) {
    console.log(`[API Request Body]`, config.data);
  }
  return config;
}, (error) => {
  console.error('[API Request Error]', error);
  return Promise.reject(error);
});

// Response interceptor for logging
api.interceptors.response.use((response) => {
  console.log(`[API Response Status] Code: ${response.status} ${response.statusText} | URL: ${response.config.url}`);
  console.log(`[API Response Headers]`, response.headers);
  console.log(`[API Response Body]`, response.data);
  return response;
}, (error) => {
  // If request failed
  if (error.response) {
    console.log(`[API Response Status] Code: ${error.response.status} | URL: ${error.config?.url}`);
    console.log(`[API Response Headers]`, error.response.headers);
    console.log(`[API Response Body]`, error.response.data);

    // Secure HTML error page detection to avoid breaking JSON outputs
    const contentType = error.response.headers['content-type'] || '';
    if (contentType && !contentType.includes('application/json')) {
      const text = typeof error.response.data === 'string' ? error.response.data : JSON.stringify(error.response.data);
      const snippet = text ? (text.length > 150 ? text.substring(0, 150) + '...' : text) : 'Empty response';
      // Reject with a detailed descriptive Error
      return Promise.reject(new Error(`Expected JSON response, but received Content-Type "${contentType}" (HTTP ${error.response.status}). Response snippet: ${snippet}`));
    }
  } else {
    console.error('[API Network Error]', error);
  }
  return Promise.reject(error);
});

// Compatibility layer for existing codebase usage
class ApiClient {
  static async request(method, endpoint, data = null, config = {}) {
    try {
      const response = await api({
        method,
        url: endpoint,
        data,
        ...config
      });
      return response.data;
    } catch (error) {
      // Re-throw errors handled in the interceptor or wrap appropriately
      throw new Error(error.response?.data?.error || error.message || 'API request failed.');
    }
  }

  static get(endpoint) {
    return this.request('GET', endpoint);
  }

  static post(endpoint, body) {
    return this.request('POST', endpoint, body);
  }

  static put(endpoint, body) {
    return this.request('PUT', endpoint, body);
  }

  static delete(endpoint) {
    return this.request('DELETE', endpoint);
  }
}

export default ApiClient;
