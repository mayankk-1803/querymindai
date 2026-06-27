const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

class ApiClient {
  static getHeaders() {
    const token = localStorage.getItem('qm_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  }

  static async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers = this.getHeaders();
    
    const config = {
      ...options,
      headers: {
        ...headers,
        ...options.headers
      }
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    // Temporary logs for request details
    console.log(`[API Request] Method: ${config.method || 'GET'} | URL: ${url}`);
    if (config.body) {
      console.log(`[API Request Body]`, config.body);
    }

    try {
      const response = await fetch(url, config);
      
      // Temporary logs for response metadata
      console.log(`[API Response Status] Code: ${response.status} ${response.statusText} | URL: ${url}`);
      
      const responseHeaders = {};
      response.headers.forEach((val, key) => {
        responseHeaders[key] = val;
      });
      console.log(`[API Response Headers]`, responseHeaders);

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        console.log(`[API Response Body (JSON)]`, data);
        
        if (!response.ok) {
          throw new Error(data.error || `HTTP error! status: ${response.status}`);
        }
        
        return data;
      } else {
        const text = await response.text();
        console.log(`[API Response Body (Raw)]`, text);
        
        const snippet = text ? (text.length > 150 ? text.substring(0, 150) + '...' : text) : 'Empty response';
        throw new Error(`Expected JSON response, but received Content-Type "${contentType || 'unknown'}" (HTTP ${response.status}). Response snippet: ${snippet}`);
      }
    } catch (error) {
      console.error(`[API Request Error] on ${endpoint}:`, error);
      throw error;
    }
  }

  static get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  static post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body
    });
  }

  static put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body
    });
  }

  static delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export default ApiClient;
