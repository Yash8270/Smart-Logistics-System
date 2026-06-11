import React, { useEffect, useState } from 'react';
import { MonitorSmartphone, Target, AlertTriangle, Truck, CheckCircle, XCircle, Database, User, MapPin } from 'lucide-react';
import api from '../services/api';
import LoadingState from '../components/LoadingState';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';

const DigitalTwinMap = () => {
  const [analytics, setAnalytics] = useState(null);
  const [warehouses, setWarehouses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDigitalTwinData = async () => {
      try {
        const [analyticsData, whData, drData, delData] = await Promise.all([
          api.get('/api/digital-twin/analytics'),
          api.get('/api/warehouses'),
          api.get('/api/drivers'),
          api.get('/api/deliveries')
        ]);
        setAnalytics(analyticsData);
        setWarehouses(whData);
        setDrivers(drData);
        setDeliveries(delData);
      } catch (err) {
        console.error("Error fetching Digital Twin data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDigitalTwinData();
  }, []);

  if (loading) {
    return <LoadingState message="Initializing Digital Twin environment..." />;
  }

  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col p-6 h-full overflow-y-auto">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Digital Twin</h2>
          <p className="text-sm text-slate-600">Real-time operational overview and network analytics.</p>
        </div>
        <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold uppercase rounded-md flex items-center">
          <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
          Live Sync Active
        </span>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <DashboardCard title="Delivery Success Rate" value={`${analytics?.deliverySuccessRate || 0}%`} icon={Target} color="green" />
        <DashboardCard title="Avg Warehouse Utilization" value={`${analytics?.warehouseUtilization || 0}%`} icon={Database} color="blue" />
        <DashboardCard title="Active Deliveries" value={analytics?.activeDeliveries || 0} icon={Truck} color="primary" />
        <DashboardCard title="Active Drivers" value={analytics?.activeDrivers || 0} icon={MonitorSmartphone} color="orange" />
      </div>

      {/* Main Simulation Panel Replacement -> Operations Overview */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
        <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Operations Simulation Overview</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-lg border border-slate-100">
            <Truck className="w-8 h-8 text-primary-500 mb-2" />
            <span className="text-2xl font-bold text-slate-800">{analytics?.activeDeliveries || 0}</span>
            <span className="text-xs font-semibold text-slate-500 uppercase mt-1">Active Deliveries</span>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-green-50 rounded-lg border border-green-100">
            <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
            <span className="text-2xl font-bold text-slate-800">{analytics?.completedDeliveries || 0}</span>
            <span className="text-xs font-semibold text-green-700 uppercase mt-1">Completed Deliveries</span>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-red-50 rounded-lg border border-red-100">
            <XCircle className="w-8 h-8 text-red-500 mb-2" />
            <span className="text-2xl font-bold text-slate-800">{analytics?.failedDeliveries || 0}</span>
            <span className="text-xs font-semibold text-red-700 uppercase mt-1">Failed Deliveries</span>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-orange-50 rounded-lg border border-orange-100">
            <AlertTriangle className="w-8 h-8 text-orange-500 mb-2" />
            <span className="text-2xl font-bold text-slate-800">{analytics?.lowStockAlerts || 0}</span>
            <span className="text-xs font-semibold text-orange-700 uppercase mt-1">Low Stock Alerts</span>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-blue-50 rounded-lg border border-blue-100">
            <Database className="w-8 h-8 text-blue-500 mb-2" />
            <span className="text-2xl font-bold text-slate-800">{analytics?.warehouseUtilization || 0}%</span>
            <span className="text-xs font-semibold text-blue-700 uppercase mt-1">Global Utilization</span>
            <div className="w-full bg-blue-200 rounded-full h-1.5 mt-3">
              <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${analytics?.warehouseUtilization || 0}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Operational Grid */}
      <h3 className="text-lg font-bold text-slate-900 mb-4">Live Operational Grid</h3>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Warehouses Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50 rounded-t-xl">
            <Database className="w-5 h-5 text-slate-500 mr-2" />
            <h4 className="font-bold text-slate-800">Warehouses</h4>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {warehouses?.slice(0, 10).map(wh => {
              const util = Number(wh.currentUtilization || 0);
              return (
                <div key={wh.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-sm text-slate-800">{wh.name}</span>
                    <span className={`text-xs font-bold ${util > 90 ? 'text-red-600' : 'text-primary-600'}`}>{util}% Utilized</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 mb-2">
                    <div className={`h-1.5 rounded-full ${util > 90 ? 'bg-red-500' : 'bg-primary-500'}`} style={{ width: `${util}%` }}></div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Current: {util}%</span>
                    <span>Max: {wh.capacity || 0} units</span>
                  </div>
                </div>
              );
            })}
            {(!warehouses || warehouses.length === 0) && <div className="p-4 text-center text-sm text-slate-500">No active warehouses</div>}
          </div>
        </div>

        {/* Drivers Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50 rounded-t-xl">
            <User className="w-5 h-5 text-slate-500 mr-2" />
            <h4 className="font-bold text-slate-800">Fleet Drivers</h4>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {drivers?.filter(d => d.status !== 'OFFLINE').slice(0, 10).map(dr => {
              const drDeliveries = deliveries?.filter(d => d.driver?.id === dr.id && ['ASSIGNED', 'STARTED'].includes(d.status)).length || 0;
              return (
                <div key={dr.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-sm text-slate-800">{dr.user?.firstName} {dr.user?.lastName}</p>
                    <p className="text-xs text-slate-500 mt-1">{drDeliveries} assigned deliveries</p>
                  </div>
                  <StatusBadge status={dr.status} />
                </div>
              );
            })}
            {(!drivers || drivers.filter(d => d.status !== 'OFFLINE').length === 0) && <div className="p-4 text-center text-sm text-slate-500">No active drivers</div>}
          </div>
        </div>

        {/* Deliveries Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50 rounded-t-xl">
            <MapPin className="w-5 h-5 text-slate-500 mr-2" />
            <h4 className="font-bold text-slate-800">Live Deliveries</h4>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {deliveries?.filter(d => ['ASSIGNED', 'STARTED', 'CREATED'].includes(d.status)).slice(0, 10).map(del => (
              <div key={del.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{del.order?.trackingNumber || 'N/A'}</span>
                  </div>
                  <StatusBadge status={del.status} />
                </div>
                <div className="text-xs text-slate-600 mt-2 truncate">
                  <span className="font-semibold text-slate-400 mr-1">To:</span> {del.order?.deliveryAddress || 'Unknown Destination'}
                </div>
              </div>
            ))}
            {(!deliveries || deliveries.filter(d => ['ASSIGNED', 'STARTED', 'CREATED'].includes(d.status)).length === 0) && <div className="p-4 text-center text-sm text-slate-500">No active deliveries</div>}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DigitalTwinMap;
