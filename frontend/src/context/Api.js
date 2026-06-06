import React, { useState, useEffect, useCallback } from 'react';
import AppContext from './AppContext';

const Api = (props) => {
  const host = "http://localhost:8080";

  // Auth state
  const [authdata, setauthdata] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // App domain state
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);

  // Loading states
  const [loadingBarProgress, setLoadingBarProgress] = useState(0);
  const [loginLoading, setLoginLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper for auth headers
  const getHeaders = useCallback(() => {
    return {
      'Content-Type': 'application/json',
      ...(authdata?.authtoken ? { Authorization: `Bearer ${authdata.authtoken}` } : {})
    };
  }, [authdata]);

  // Load cookies / local storage on mount
  useEffect(() => {
    try {
      const authtoken = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      if (authtoken) {
        setauthdata({ authtoken, role });
      }
    } catch (error) {
      console.log("Storage load error:", error);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  // ── Login ─────────────────────────────────────────────────────
  const login_fxn = async (credentials) => {
    setLoadingBarProgress(30);
    setLoginLoading(true);
    setError(null);
    try {
      const response = await fetch(`${host}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      setLoadingBarProgress(60);
      
      const json = await response.json();
      
      if (response.status === 401 || response.status === 500 || !response.ok) {
        setError(json.error || json.message || 'Something went wrong');
        setLoadingBarProgress(100);
        setLoginLoading(false);
        throw new Error(json.error || json.message || 'Something went wrong');
      }

      setauthdata({ authtoken: json.token, role: json.role });
      localStorage.setItem('token', json.token);
      localStorage.setItem('role', json.role);
      
      setLoadingBarProgress(100);
      return json;
    } catch (error) {
      console.log("Login error:", error);
      setError(error.message);
      setLoadingBarProgress(100);
      throw error;
    } finally {
      setLoginLoading(false);
    }
  };

  // ── Register ──────────────────────────────────────────────────
  const register_fxn = async (userData) => {
    setLoadingBarProgress(30);
    setLoginLoading(true);
    setError(null);
    try {
      const response = await fetch(`${host}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      setLoadingBarProgress(60);
      
      const json = await response.json();
      
      if (!response.ok) {
        setError(json.error || json.message || 'Something went wrong');
        setLoadingBarProgress(100);
        setLoginLoading(false);
        throw new Error(json.error || json.message || 'Something went wrong');
      }

      setLoadingBarProgress(100);
      return json;
    } catch (error) {
      console.log("Register error:", error);
      setError(error.message);
      setLoadingBarProgress(100);
      throw error;
    } finally {
      setLoginLoading(false);
    }
  };

  // ── Logout ────────────────────────────────────────────────────
  const logout_fxn = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setauthdata(null);
    window.location.href = "/auth/login";
  };

  // ── Generic Fetch Helper ──────────────────────────────────────
  const fetchWithAuth = async (endpoint, options = {}) => {
    try {
      const response = await fetch(`${host}${endpoint}`, {
        ...options,
        headers: {
          ...getHeaders(),
          ...options.headers
        }
      });
      
      if (response.status === 401) {
        logout_fxn();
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
        throw new Error(data?.message || data || "An error occurred");
      }
      return data;
    } catch (error) {
      console.error(`Fetch error on ${endpoint}:`, error);
      throw error;
    }
  };

  // ── Data Fetching Methods ─────────────────────────────────────
  const getProducts = async () => {
    setDataLoading(true);
    try {
      const data = await fetchWithAuth('/api/products');
      setProducts(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getWarehouses = async () => {
    setDataLoading(true);
    try {
      const data = await fetchWithAuth('/api/warehouses');
      setWarehouses(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getInventory = async () => {
    setDataLoading(true);
    try {
      const data = await fetchWithAuth('/api/inventory');
      setInventory(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getDrivers = async () => {
    setDataLoading(true);
    try {
      const data = await fetchWithAuth('/api/drivers');
      setDrivers(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getOrders = async () => {
    setDataLoading(true);
    try {
      const data = await fetchWithAuth('/api/orders');
      setOrders(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const createOrder = async (orderData) => {
    try {
      const data = await fetchWithAuth('/api/orders', {
        method: 'POST',
        body: JSON.stringify(orderData)
      });
      setOrders([...orders, data]);
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const getDeliveries = async () => {
    setDataLoading(true);
    try {
      const data = await fetchWithAuth('/api/deliveries');
      setDeliveries(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getDashboardStats = async () => {
    setDataLoading(true);
    try {
      const data = await fetchWithAuth('/api/analytics/dashboard');
      setDashboardStats(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{
      authdata, setauthdata, authLoading, error,
      login_fxn, register_fxn, logout_fxn,
      products, getProducts,
      warehouses, getWarehouses,
      inventory, getInventory,
      drivers, getDrivers,
      orders, getOrders, createOrder,
      deliveries, getDeliveries,
      dashboardStats, getDashboardStats,
      loadingBarProgress, setLoadingBarProgress,
      loginLoading, dataLoading
    }}>
      {props.children}
    </AppContext.Provider>
  );
};

export default Api;
