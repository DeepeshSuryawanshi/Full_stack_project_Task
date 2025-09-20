import axios from "axios";
import { getTokenFromCookies } from "@/utils/index";

const token = getTokenFromCookies();
const api = axios.create({
  baseURL: import.meta.env?.VITE_BACKEND_URL || 'http://localhost:3000/',
  headers: {
    'Content-Type': 'application/json',
    Authorization : `Bearer ${token}`,
    "ngrok-skip-browser-warning": import.meta.env.DEV 
      ? "DEVELOPMENT" 
      : undefined
  }
});

// Enhanced request interceptor
api.interceptors.request.use((config) => {
    const token = getTokenFromCookies();
  // Add debug logging
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.warn('No JWT token found in cookies');
  }
  
  // Ensure proper header casing
  if (config.headers?.authorization) {
    config.headers.Authorization = config.headers.authorization;
    delete config.headers.authorization;
  }
  
  return config;
}, (error) => {
  console.error('Request interceptor error:', error);
  return Promise.reject(error);
});

export default api;