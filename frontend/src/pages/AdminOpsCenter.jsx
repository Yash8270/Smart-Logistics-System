import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Bell, Settings, Grid, Search, HelpCircle, CheckCircle, 
  LayoutDashboard, Map, MonitorSmartphone, BarChart2, Truck, Plus, X
} from 'lucide-react';
import AppContext from '../context/AppContext';
import driverImg from '../assets/driver.jpg';

const AdminOpsCenter = () => {
  const { 
    deliveries, getDeliveries, 
    drivers, getDrivers,
    warehouses, getWarehouses,
    inventory, getInventory,
    products, getProducts,
    dashboardStats, getDashboardStats,
    refreshDashboardData,
    syncing,
    dataLoading 
  } = useContext(AppContext);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const handleLiveSync = async () => {
    try {
      await refreshDashboardData();
      showToast('Dashboard synchronized successfully', 'success');
    } catch (err) {
      showToast('Synchronization failed. Please try again.', 'error');
    }
  };

  useEffect(() => {
    getDeliveries();
    getDrivers();
    getWarehouses();
    getInventory();
    getProducts();
    getDashboardStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compute dynamic metrics
  const activeAssets = (drivers?.length || 0) + (warehouses?.length || 0) + (products?.length || 0) + (deliveries?.filter(d => d.status === 'STARTED' || d.status === 'ASSIGNED').length || 0);

  const globalHealthAvg = useMemo(() => {
    if (!warehouses || warehouses.length === 0) return 0;
    const totalUtil = warehouses.reduce((acc, w) => acc + (w.currentUtilization || 0), 0);
    return Math.round(totalUtil / warehouses.length);
  }, [warehouses]);

  const liveAlerts = useMemo(() => {
    const alerts = [];
    
    // Inventory low stock
    inventory?.forEach(inv => {
      if (inv.quantity <= (inv.reorderLevel || 10)) {
        alerts.push({
          type: 'CRITICAL',
          title: 'LOW STOCK',
          subject: inv.product?.name || 'Unknown Product',
          description: `Inventory level (${inv.quantity}) dropped below reorder threshold in ${inv.warehouse?.name}.`,
          time: 'Just now'
        });
      }
    });

    // Failed Deliveries
    deliveries?.forEach(del => {
      if (del.status === 'FAILED') {
        alerts.push({
          type: 'CRITICAL',
          title: 'DELIVERY FAILED',
          subject: `Delivery ${del.id?.substring(0,8)}`,
          description: `Delivery failed for ${del.order?.deliveryAddress}.`,
          time: new Date(del.updatedAt || Date.now()).toLocaleTimeString()
        });
      }
    });

    // Warehouse capacity
    warehouses?.forEach(wh => {
      if (Number(wh.currentUtilization || 0) > 90) {
        alerts.push({
          type: 'CRITICAL',
          title: 'CAPACITY CRITICAL',
          subject: wh.name,
          description: `Warehouse is operating at ${wh.currentUtilization}% capacity.`,
          time: 'Just now'
        });
      }
    });

    // Offline Drivers
    drivers?.forEach(dr => {
      if (dr.status === 'OFFLINE') {
        alerts.push({
          type: 'WARNING',
          title: 'DRIVER OFFLINE',
          subject: `${dr.user?.firstName || 'Unknown'} ${dr.user?.lastName || 'Driver'}`,
          description: `Driver went offline during shift window.`,
          time: new Date(dr.updatedAt || Date.now()).toLocaleTimeString()
        });
      }
    });

    return alerts.sort((a,b) => a.type === 'CRITICAL' ? -1 : 1).slice(0, 10); // show top 10
  }, [inventory, deliveries, warehouses, drivers]);

  const criticalAlertsCount = liveAlerts.filter(a => a.type === 'CRITICAL').length;
  const warningAlertsCount = liveAlerts.filter(a => a.type === 'WARNING').length;

  return (
    <div className="p-6 relative h-full flex flex-col">
          {dataLoading && !dashboardStats ? (
             <div className="flex justify-center items-center h-full">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700"></div>
             </div>
          ) : (
          <>
            <div className="flex justify-between items-end mb-6 shrink-0">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Operations Center</h2>
                <p className="text-sm text-slate-600">Monitoring {activeAssets} active assets system-wide.</p>
              </div>
              <div className="flex space-x-3">
                <button className="px-4 py-1.5 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 shadow-sm">
                  Export Report
                </button>
                <button 
                  onClick={handleLiveSync}
                  disabled={syncing}
                  className="px-4 py-1.5 bg-primary-700 text-white rounded-md text-sm font-medium hover:bg-primary-800 shadow-sm disabled:opacity-70 flex items-center"
                >
                  {syncing ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                      Syncing...
                    </>
                  ) : 'Live Sync'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-[calc(100%-80px)] min-h-[600px]">
              {/* Left Column */}
              <div className="xl:col-span-3 flex flex-col space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Fleet Status</h3>
                  <span className="bg-primary-100 text-primary-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Live</span>
                </div>
                
                {deliveries && deliveries.length > 0 ? deliveries.slice(0, 3).map((delivery, i) => (
                  <div key={i} className={`bg-white border border-slate-200 rounded-lg p-4 shadow-sm relative overflow-hidden ${i === 0 ? 'bg-primary-50 border-primary-100' : ''}`}>
                    <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${delivery.status === 'DELAYED' ? 'bg-orange-500' : 'bg-primary-500'}`}></div>
                    <h4 className="font-bold text-slate-900 text-sm mb-1">{delivery.id?.substring(0,8)}</h4>
                    <p className="text-xs text-slate-500 mb-1">{delivery.status}</p>
                    <p className="text-xs text-slate-700 font-medium truncate">{delivery.order?.deliveryAddress || 'No destination'}</p>
                    {delivery.driver && (
                      <p className="text-xs text-slate-500 mt-1">By: {delivery.driver?.user?.firstName} {delivery.driver?.user?.lastName}</p>
                    )}
                  </div>
                )) : (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                    <p className="text-xs text-slate-500 font-semibold">No active deliveries.</p>
                  </div>
                )}

                <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-200">
                  <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Driver Status</h3>
                  <a href="#" className="text-xs font-bold text-primary-700 hover:text-primary-800">View All</a>
                </div>

                <div className="space-y-4">
                  {drivers && drivers.length > 0 ? drivers.slice(0, 2).map((driver, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <div className="relative">
                        <img src={driverImg} alt="Driver" className="h-10 w-10 rounded-full object-cover border border-slate-200" />
                        <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${driver.status === 'RESTING' ? 'bg-orange-500' : 'bg-primary-500'}`}></div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{driver.user?.firstName} {driver.user?.lastName}</div>
                        <div className="text-xs text-slate-500">{driver.status}</div>
                      </div>
                    </div>
                  )) : (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                      <p className="text-xs text-slate-500 font-semibold">No drivers available.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Middle Column */}
              <div className="xl:col-span-6 flex flex-col space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 shrink-0">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Warehouse Health</h3>
                      <p className="text-sm text-slate-500">Real-time throughput and storage capacity.</p>
                    </div>
                    <div className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200">
                      Global Avg: <span className="font-bold">{globalHealthAvg}%</span>
                    </div>
                  </div>
                  
                  {/* Donut Charts */}
                  <div className="grid grid-cols-4 gap-4 mt-8">
                    {warehouses && warehouses.length > 0 ? (
                      warehouses.slice(0, 4).map((stat, i) => {
                      const util = Number(stat.currentUtilization || 0);
                      const val = `${util}%`;
                      const loc = stat.city || stat.name;
                      const diff = stat.isActive ? 'ACTIVE' : 'OFFLINE';
                      const color = util > 80 ? 'border-orange-500' : 'border-primary-700';
                      const tColor = 'text-slate-500';
                      
                      return (
                        <div key={i} className="text-center flex flex-col items-center">
                          <div className={`w-20 h-20 rounded-full border-[6px] ${color} flex items-center justify-center mb-4`}>
                            <div className="flex flex-col items-center">
                               <span className="text-xl font-bold text-slate-900 leading-none">{val}</span>
                               <span className="text-[9px] font-bold text-slate-400 mt-0.5">LOAD</span>
                            </div>
                          </div>
                          <div className="text-xs font-bold text-slate-800 leading-tight mb-1">{loc}</div>
                          <div className={`text-[10px] font-semibold ${tColor}`}>{diff}</div>
                        </div>
                      )
                    })
                    ) : (
                      <div className="col-span-4 p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                        <p className="text-xs text-slate-500 font-semibold">No warehouse data available.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex-1 flex flex-col min-h-[200px]">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-md font-bold text-slate-900">Route Congestion Index</h3>
                    <div className="flex items-center space-x-3 text-xs font-medium text-slate-500">
                       <span className="flex items-center"><span className="w-3 h-3 bg-slate-200 rounded-sm mr-1"></span> Low</span>
                       <span className="flex items-center"><span className="w-3 h-3 bg-primary-500 rounded-sm mr-1"></span> Med</span>
                       <span className="flex items-center"><span className="w-3 h-3 bg-orange-500 rounded-sm mr-1"></span> High</span>
                    </div>
                  </div>
                  <div className="flex-1 bg-slate-50 rounded-lg border border-slate-100 flex flex-col items-center justify-center p-6 text-center">
                    <p className="text-slate-500 text-sm font-semibold mb-1">Route Optimization API not implemented</p>
                    <span className="px-3 py-1 bg-slate-200 text-slate-600 rounded-md text-xs font-bold uppercase tracking-wide">Feature Not Available</span>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="xl:col-span-3 flex flex-col h-full overflow-hidden">
                 <div className="mb-4 shrink-0">
                    <h3 className="text-xs font-bold text-slate-900 tracking-wider flex items-center">
                      <span className="text-orange-500 mr-2">⚠</span> REAL-TIME ALERTS
                    </h3>
                    <div className="text-[10px] font-semibold text-slate-500 ml-6 uppercase">
                      {criticalAlertsCount} Critical | {warningAlertsCount} Warnings
                    </div>
                 </div>

                 <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                   {liveAlerts.length > 0 ? liveAlerts.map((alert, i) => (
                     <div key={i} className={`bg-white border-l-4 ${alert.type === 'CRITICAL' ? 'border-red-500' : 'border-orange-500'} rounded-r-lg p-4 shadow-sm border-y border-r border-slate-200`}>
                        <div className="flex justify-between text-[10px] font-bold mb-1">
                          <span className={alert.type === 'CRITICAL' ? 'text-red-600 uppercase' : 'text-orange-500 uppercase'}>{alert.title}</span>
                          <span className="text-slate-400">{alert.time}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mb-1">{alert.subject}</h4>
                        <p className="text-xs text-slate-600 mb-3">{alert.description}</p>
                     </div>
                   )) : (
                     <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center">
                       <p className="text-xs text-slate-500 font-semibold">No alerts available.</p>
                     </div>
                   )}
                 </div>
              </div>
            </div>
          </>
          )}
          {/* Floating Action Button */}
          <button className="absolute bottom-6 right-6 w-12 h-12 bg-primary-700 text-white rounded-md shadow-lg flex items-center justify-center hover:bg-primary-800 transition-colors">
             <Plus className="w-6 h-6" />
          </button>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-4 py-3 rounded-md shadow-lg border text-sm font-semibold flex items-center z-50 ${
          toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'
        }`}>
          {toast.message}
          <button onClick={() => setToast(null)} className="ml-4 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminOpsCenter;
