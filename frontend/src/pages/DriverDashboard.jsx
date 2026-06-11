import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Settings, Truck, Map, Clock, CheckCircle, Navigation } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import AppContext from '../context/AppContext';

const DriverDashboard = () => {
  const { authdata } = useContext(AuthContext);
  const { dashboardStats, getDriverDashboardStats, dataLoading } = useContext(AppContext);

  useEffect(() => {
    getDriverDashboardStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-6 h-full flex flex-col">
          {dataLoading && !dashboardStats ? (
             <div className="flex justify-center items-center h-full">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700"></div>
             </div>
          ) : (
            <>
              <h2 className="text-xl font-bold text-slate-900 mb-6 shrink-0">Overview</h2>
              <div className="grid grid-cols-3 gap-6 mb-8 shrink-0">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                    <Map className="h-6 w-6 text-primary-700" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Deliveries</div>
                    <div className="text-2xl font-bold text-slate-900">{dashboardStats?.assignedDeliveries || 0}</div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mr-4">
                    <Clock className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending / En-Route</div>
                    <div className="text-2xl font-bold text-slate-900">{dashboardStats?.pendingDeliveries || 0}</div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed</div>
                    <div className="text-2xl font-bold text-slate-900">{dashboardStats?.completedDeliveries || 0}</div>
                  </div>
                </div>
              </div>
            </>
          )}
    </div>
  );
};

export default DriverDashboard;
