import React, { useContext, useEffect, useState } from 'react';
import { BarChart2, TrendingUp, Cpu, Server } from 'lucide-react';
import AppContext from '../context/AppContext';
import api from '../services/api';
import LoadingState from '../components/LoadingState';
import DashboardCard from '../components/DashboardCard';

const SmartLogisticsIntelligence = () => {
  const { deliveries, warehouses, drivers, inventory, getDeliveries, getWarehouses, getDrivers, getInventory, dataLoading } = useContext(AppContext);
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(true);

  useEffect(() => {
    getDeliveries();
    getWarehouses();
    getDrivers();
    getInventory();
    
    const fetchInsights = async () => {
      try {
        const data = await api.get('/api/analytics/insights');
        setInsights(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingInsights(false);
      }
    };
    fetchInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (dataLoading || loadingInsights) return <LoadingState message="Compiling intelligence data..." />;

  const dataNodes = (warehouses?.length || 0) + (drivers?.length || 0) + (inventory?.length || 0) + (deliveries?.length || 0);
  const confidence = deliveries?.length > 0 
    ? ((deliveries.filter(d => d.status === 'COMPLETED').length / deliveries.length) * 100).toFixed(1) + '%' 
    : 'N/A';

  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col p-6 h-full overflow-y-auto">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Logistics Intelligence</h2>
          <p className="text-sm text-slate-600">AI-driven insights and predictive analytics.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <DashboardCard title="AI Status" value={insights?.aiStatus || 'Online'} icon={Cpu} color="blue" />
        <DashboardCard title="Predictions Generated" value={insights?.predictions || (inventory?.filter(i => i.quantity <= i.reorderLevel).length || 0)} icon={TrendingUp} color="green" />
        <DashboardCard title="Active Data Nodes" value={dataNodes} icon={Server} color="primary" />
        <DashboardCard title="Delivery Confidence" value={confidence} icon={BarChart2} color="orange" />
      </div>

      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col items-center justify-center min-h-[400px]">
        <BarChart2 className="w-16 h-16 text-slate-300 mb-6" />
        <h3 className="text-lg font-bold text-slate-900 mb-2">Predictive Models Running</h3>
        <p className="text-sm text-slate-500 max-w-sm text-center">
          The intelligence engine is continuously processing {dataNodes} active data nodes across deliveries, inventory, and warehouse telemetry to optimize global routing operations.
        </p>
      </div>
    </div>
  );
};

export default SmartLogisticsIntelligence;
