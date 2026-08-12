import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Settings, Truck, Map, Clock, CheckCircle, Navigation } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import AppContext from '../context/AppContext';

const DriverDashboard = () => {
  const { authdata, user } = useContext(AuthContext);
  const { dashboardStats, getDriverDashboardStats, dataLoading, drivers, getDrivers, updateDriverStatus } = useContext(AppContext);

  useEffect(() => {
    getDriverDashboardStats();
    getDrivers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const myProfile = drivers?.find(d => d.user?.id === user?.id);
  const isOnline = myProfile?.status === 'AVAILABLE' || myProfile?.status === 'ASSIGNED';

  const handleToggleStatus = async () => {
    if (!myProfile) return;
    const newStatus = myProfile.status === 'OFFLINE' || myProfile.status === 'RESTING' ? 'AVAILABLE' : 'OFFLINE';
    await updateDriverStatus(myProfile.id, newStatus);
    getDrivers(); // Refresh to get the latest status locally
  };

  return (
    <div className="p-6 h-full flex flex-col">
          {dataLoading && !dashboardStats ? (
             <div className="flex justify-center items-center h-full">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700"></div>
             </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-6 shrink-0">
                <h2 className="text-xl font-bold text-slate-900">Overview</h2>
                {myProfile && (
                  <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
                    <span className="text-sm font-semibold text-slate-700">Status: {myProfile.status}</span>
                    {myProfile.status === 'DELIVERY_IN_PROGRESS' ? (
                      <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded-full uppercase tracking-wider">Busy</span>
                    ) : (
                      <button 
                        onClick={handleToggleStatus}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-600 focus:ring-offset-2 ${isOnline ? 'bg-green-500' : 'bg-slate-300'}`}
                      >
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isOnline ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    )}
                  </div>
                )}
              </div>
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
