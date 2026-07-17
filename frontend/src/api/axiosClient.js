import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

// Attach JWT and set Content-Type smartly
api.interceptors.request.use((config) => {
  // Only set JSON Content-Type when not uploading a file (FormData handles its own boundary)
  if (!(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json";
  }

  const stored = localStorage.getItem("cardio_user");
  if (stored) {
    try {
      const user = JSON.parse(stored);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch {}
  }
  return config;
});

// Handle 401 — only redirect if user was actually logged in
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const stored = localStorage.getItem("cardio_user");
      if (stored) {
        localStorage.removeItem("cardio_user");
        window.location.href = "/";
      }
    }
    return Promise.reject(err);
  }
);

export default api;
