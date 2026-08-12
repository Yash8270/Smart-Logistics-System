const HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const handleResponse = async (response) => {
  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    window.location.href = "/auth/login";
    throw new Error("Unauthorized");
  }
  
  const contentType = response.headers.get("content-type");
  let data = null;
  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }
  
  if (!response.ok) {
    throw new Error(data?.message || data?.error || data || "An error occurred");
  }
  return data;
};

const api = {
  get: async (endpoint) => {
    const response = await fetch(`${HOST}${endpoint}`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse(response);
  },
  
  post: async (endpoint, body) => {
    const response = await fetch(`${HOST}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body)
    });
    return handleResponse(response);
  },

  put: async (endpoint, body) => {
    const response = await fetch(`${HOST}${endpoint}`, {
      method: 'PUT',
      headers: getHeaders(),
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    return handleResponse(response);
  },

  delete: async (endpoint) => {
    const response = await fetch(`${HOST}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(response);
  }
};

export default api;
