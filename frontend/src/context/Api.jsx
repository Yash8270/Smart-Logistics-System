import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import AppContext from './AppContext';
import { useWebSocket } from './WebSocketContext';
import api from '../services/api';

const Api = (props) => {
  // App domain state
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);

  const [customerCart, setCustomerCart] = useState([]);
  const [customerCatalog, setCustomerCatalog] = useState([]);

  const [telemetry, setTelemetry] = useState(null);

  // Loading states
  const [loadingBarProgress, setLoadingBarProgress] = useState(0);
  const [dataLoading, setDataLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [liveTrackingEvent, setLiveTrackingEvent] = useState(null);

  const { isConnected, subscribe } = useWebSocket();

  useEffect(() => {
    if (isConnected) {
      console.log("WebSocket connected. Setting up subscriptions...");
      const role = localStorage.getItem('role');
      
      const subs = [];
      
      if (role === 'ADMIN') {
        subs.push(subscribe('/topic/deliveries', (msg) => {
          toast.success(`Delivery Update: ${msg.status}`);
          getDeliveries();
          getDashboardStats();
          getControlTowerTelemetry();
        }));
        subs.push(subscribe('/topic/tracking', (msg) => {
          getDeliveries(); // Optionally update single item instead
        }));
        subs.push(subscribe('/topic/notifications', (msg) => {
          toast(msg.message, { icon: '🔔' });
        }));
      } else if (role === 'DRIVER') {
        subs.push(subscribe('/user/queue/deliveries', (msg) => {
          toast.success(`Delivery Update: ${msg.status}`);
          getMyDeliveries();
          getDriverDashboardStats();
        }));
      } else if (role === 'CUSTOMER') {
        subs.push(subscribe('/user/queue/tracking', (msg) => {
          if (msg.latitude && msg.longitude) {
              setLiveTrackingEvent(msg);
          } else {
              toast.success(`Your Delivery is now: ${msg.status}`);
          }
          getMyOrders();
          getCustomerDashboardStats();
        }));
      }

      return () => {
        subs.forEach(s => s && s.unsubscribe());
      };
    }
  }, [isConnected]);

  // ── Data Fetching Methods ─────────────────────────────────────
  const getProducts = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/products');
      setProducts(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const createProduct = async (productData) => {
    try {
      const data = await api.post('/api/products', productData);
      setProducts([...products, data]);
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const updateProduct = async (id, productData) => {
    try {
      const data = await api.put(`/api/products/${id}`, productData);
      setProducts(products.map(p => p.id === id ? data : p));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/api/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const getWarehouses = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/warehouses');
      setWarehouses(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const createWarehouse = async (warehouseData) => {
    try {
      const data = await api.post('/api/warehouses', warehouseData);
      setWarehouses([...warehouses, data]);
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const updateWarehouse = async (id, warehouseData) => {
    try {
      const data = await api.put(`/api/warehouses/${id}`, warehouseData);
      setWarehouses(warehouses.map(w => w.id === id ? data : w));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const deleteWarehouse = async (id) => {
    try {
      await api.delete(`/api/warehouses/${id}`);
      setWarehouses(warehouses.filter(w => w.id !== id));
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const getInventory = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/inventory');
      setInventory(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const addInventory = async (inventoryData) => {
    try {
      const data = await api.post(`/api/inventory`, inventoryData);
      setInventory([...inventory, data]);
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const updateInventory = async (id, inventoryData) => {
    try {
      const data = await api.put(`/api/inventory/${id}`, inventoryData);
      setInventory(inventory.map(i => i.id === id ? data : i));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const deleteInventory = async (id) => {
    try {
      await api.delete(`/api/inventory/${id}`);
      setInventory(inventory.filter(i => i.id !== id));
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const getDrivers = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/drivers');
      setDrivers(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const createDriverProfile = async (driverData) => {
    try {
      const data = await api.post('/api/drivers', driverData);
      setDrivers([...drivers, data]);
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const updateDriver = async (id, driverData) => {
    try {
      // Expecting a PUT /api/drivers/{id} endpoint
      const data = await api.put(`/api/drivers/${id}`, driverData);
      setDrivers(drivers.map(d => d.id === id ? data : d));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const updateDriverStatus = async (id, status) => {
    try {
      const data = await api.put(`/api/drivers/${id}/status?status=${status}`);
      setDrivers(drivers.map(d => d.id === id ? data : d));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const deleteDriver = async (id) => {
    try {
      await api.delete(`/api/drivers/${id}`);
      setDrivers(drivers.filter(d => d.id !== id));
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const getOrders = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/orders');
      setOrders(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getMyOrders = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/orders/my-orders');
      setOrders(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const fetchCustomerCatalog = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/customer/catalog');
      setCustomerCatalog(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const addToCart = (product, quantity) => {
    const existingItem = customerCart.find(item => item.productId === product.productId);
    if (existingItem) {
      setCustomerCart(customerCart.map(item => 
        item.productId === product.productId 
          ? { ...item, quantity: item.quantity + quantity } 
          : item
      ));
    } else {
      setCustomerCart([...customerCart, { ...product, quantity }]);
    }
  };

  const removeFromCart = (productId) => {
    setCustomerCart(customerCart.filter(item => item.productId !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    setCustomerCart(customerCart.map(item => 
      item.productId === productId ? { ...item, quantity: Number(quantity) } : item
    ));
  };

  const clearCart = () => {
    setCustomerCart([]);
  };

  const createOrder = async (orderData) => {
    try {
      const data = await api.post('/api/orders', orderData);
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
      const data = await api.get('/api/deliveries');
      setDeliveries(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getMyDeliveries = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/deliveries/my-deliveries');
      setDeliveries(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const startDelivery = async (deliveryId) => {
    try {
      const data = await api.put(`/api/deliveries/${deliveryId}/start`);
      setDeliveries(deliveries.map(d => d.id === deliveryId ? data : d));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const completeDelivery = async (deliveryId) => {
    try {
      const data = await api.put(`/api/deliveries/${deliveryId}/complete`);
      setDeliveries(deliveries.map(d => d.id === deliveryId ? data : d));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const failDelivery = async (deliveryId, reason) => {
    try {
      const data = await api.put(`/api/deliveries/${deliveryId}/fail?reason=${encodeURIComponent(reason)}`);
      setDeliveries(deliveries.map(d => d.id === deliveryId ? data : d));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const updateDeliveryLocation = async (deliveryId, latitude, longitude) => {
    try {
      const data = await api.put(`/api/deliveries/${deliveryId}/location?latitude=${latitude}&longitude=${longitude}`);
      setDeliveries(deliveries.map(d => d.id === deliveryId ? data : d));
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const getDashboardStats = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/analytics/dashboard');
      setDashboardStats(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getCustomerDashboardStats = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/analytics/customer/dashboard');
      setDashboardStats(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const getDriverDashboardStats = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/analytics/driver/dashboard');
      setDashboardStats(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  // ── Advanced Portals Fetch Methods ────────────────────────────

  const getControlTowerTelemetry = async () => {
    setDataLoading(true);
    try {
      const data = await api.get('/api/analytics/telemetry');
      setTelemetry(data);
      return data;
    } catch (err) {
      console.log(err);
    } finally {
      setDataLoading(false);
    }
  };

  const deployFleet = async () => {
    try {
      const data = await api.post('/api/fleet/deploy');
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const getFleetStatus = async () => {
    try {
      const data = await api.get('/api/fleet/status');
      return data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const refreshDashboardData = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await Promise.allSettled([
        getProducts(),
        getWarehouses(),
        getInventory(),
        getDrivers(),
        getOrders(),
        getDeliveries(),
        getDashboardStats(),
        getControlTowerTelemetry()
      ]);
    } catch (err) {
      console.error('Error during live sync:', err);
      throw err;
    } finally {
      setSyncing(false);
    }
  };

  return (
    <AppContext.Provider value={{
      products, getProducts, createProduct, updateProduct, deleteProduct,
      warehouses, getWarehouses, createWarehouse, updateWarehouse, deleteWarehouse,
      inventory, getInventory, addInventory, updateInventory, deleteInventory,
      drivers, getDrivers, createDriverProfile, updateDriver, deleteDriver, updateDriverStatus,
      orders, getOrders, getMyOrders, createOrder,
      deliveries, getDeliveries, getMyDeliveries,
      startDelivery, completeDelivery, failDelivery, updateDeliveryLocation,
      dashboardStats, getDashboardStats, getCustomerDashboardStats, getDriverDashboardStats,
      telemetry, getControlTowerTelemetry,
      deployFleet, getFleetStatus,
      loadingBarProgress, setLoadingBarProgress,
      dataLoading,
      refreshDashboardData,
      syncing,
      customerCart, addToCart, removeFromCart, updateCartQuantity, clearCart,
      customerCatalog, fetchCustomerCatalog,
      updateDeliveryLocation,
      liveTrackingEvent
    }}>
      {props.children}
    </AppContext.Provider>
  );
};

export default Api;
