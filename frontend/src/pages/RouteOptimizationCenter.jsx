import React, { useEffect, useState } from 'react';
import { Route, Navigation, Compass, Target, X, Eye } from 'lucide-react';
import api from '../services/api';
import LoadingState from '../components/LoadingState';
import DashboardCard from '../components/DashboardCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const RouteOptimizationCenter = () => {
  const [routes, setRoutes] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState(null);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const [routesData, analyticsData] = await Promise.all([
          api.get('/api/routes'),
          api.get('/api/routes/analytics')
        ]);
        setRoutes(routesData);
        setAnalytics(analyticsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  if (loading) return <LoadingState message="Loading live routes data..." />;

  const getProgress = (status) => {
    switch(status) {
      case 'COMPLETED': return 100;
      case 'STARTED': return 75;
      case 'ASSIGNED': return 25;
      case 'FAILED': return 0;
      case 'CREATED': return 0;
      default: return 0;
    }
  };

  const columns = [
    { header: 'Delivery ID', render: (row) => <span className="font-mono text-xs">{row.deliveryId?.substring(0,8)}</span> },
    { header: 'Tracking Number', accessor: 'trackingNumber' },
    { header: 'Driver Name', accessor: 'driverName' },
    { header: 'Warehouse Name', accessor: 'warehouseName' },
    { header: 'Destination Address', render: (row) => <span className="text-xs truncate max-w-[150px] inline-block" title={row.destinationAddress}>{row.destinationAddress}</span> },
    { header: 'Distance (KM)', render: (row) => `${row.distanceKm || 0} km` },
    { header: 'ETA (Minutes)', render: (row) => `${row.estimatedTimeMinutes || 0} min` },
    { header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { header: 'Status Progress', render: (row) => {
      const progress = getProgress(row.status);
      return (
        <div className="flex items-center space-x-2">
          <div className="w-20 bg-slate-200 rounded-full h-2">
            <div className={`h-2 rounded-full ${progress === 100 ? 'bg-green-500' : progress > 0 ? 'bg-primary-500' : 'bg-slate-400'}`} style={{ width: `${progress}%` }}></div>
          </div>
          <span className="text-xs font-semibold">{progress}%</span>
        </div>
      );
    }},
    { header: 'Actions', render: (row) => (
      <button onClick={() => setSelectedRoute(row)} className="text-primary-600 hover:text-primary-800 text-xs font-semibold flex items-center">
        <Eye className="w-4 h-4 mr-1" /> View Details
      </button>
    )}
  ];

  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col p-6 h-full relative overflow-y-auto">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Route Analytics</h2>
          <p className="text-sm text-slate-600">Dynamic route processing based on live delivery data.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <DashboardCard title="Active Routes" value={analytics?.activeRoutes || 0} icon={Route} color="primary" />
        <DashboardCard title="Completed Routes" value={analytics?.completedRoutes || 0} icon={Target} color="green" />
        <DashboardCard title="Failed Routes" value={analytics?.failedRoutes || 0} icon={Navigation} color="red" />
        <DashboardCard title="Average Distance" value={`${analytics?.averageDistance || 0} km`} icon={Compass} color="blue" />
      </div>

      <div className="flex-1">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Live Routes</h3>
        <DataTable columns={columns} data={routes} keyField="deliveryId" />
      </div>

      {selectedRoute && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Route Details</h3>
                <p className="text-sm text-slate-500 font-mono mt-1">{selectedRoute.trackingNumber}</p>
              </div>
              <button onClick={() => setSelectedRoute(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Delivery ID</label>
                  <p className="font-mono text-sm text-slate-800">{selectedRoute.deliveryId}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Status</label>
                  <StatusBadge status={selectedRoute.status} />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Driver Name</label>
                  <p className="text-sm text-slate-800 font-medium">{selectedRoute.driverName || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Warehouse Name</label>
                  <p className="text-sm text-slate-800 font-medium">{selectedRoute.warehouseName || 'N/A'}</p>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Pickup Address</label>
                  <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-md border border-slate-100">{selectedRoute.pickupAddress || 'N/A'}</p>
                </div>
                
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Delivery Address</label>
                  <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-md border border-slate-100">{selectedRoute.destinationAddress || 'N/A'}</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Route Distance</label>
                  <p className="text-sm text-slate-800 font-medium">{selectedRoute.distanceKm || 0} km</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Estimated Time</label>
                  <p className="text-sm text-slate-800 font-medium">{selectedRoute.estimatedTimeMinutes || 0} minutes</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Current Latitude</label>
                  <p className="font-mono text-sm text-slate-600">{selectedRoute.currentLatitude || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Current Longitude</label>
                  <p className="font-mono text-sm text-slate-600">{selectedRoute.currentLongitude || 'N/A'}</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Created At</label>
                  <p className="text-sm text-slate-600">{selectedRoute.createdAt ? new Date(selectedRoute.createdAt).toLocaleString() : 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Started At</label>
                  <p className="text-sm text-slate-600">{selectedRoute.startedAt ? new Date(selectedRoute.startedAt).toLocaleString() : 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Completed At</label>
                  <p className="text-sm text-slate-600">{selectedRoute.completedAt ? new Date(selectedRoute.completedAt).toLocaleString() : 'N/A'}</p>
                </div>

              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 flex justify-end bg-slate-50 rounded-b-xl">
              <button onClick={() => setSelectedRoute(null)} className="px-4 py-2 text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md font-semibold text-sm transition-colors">
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteOptimizationCenter;
