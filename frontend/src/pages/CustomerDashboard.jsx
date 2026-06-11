import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Settings, Search, Package, Clock, Truck, CheckCircle, MapPin } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import AppContext from '../context/AppContext';

const CustomerDashboard = () => {
  const { authdata } = useContext(AuthContext);
  const { dashboardStats, getCustomerDashboardStats, dataLoading, customerCatalog, fetchCustomerCatalog } = useContext(AppContext);

  useEffect(() => {
    getCustomerDashboardStats();
    if (customerCatalog.length === 0) {
      fetchCustomerCatalog();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availableProductsCount = customerCatalog.length;
  const lowStockProductsCount = customerCatalog.filter(p => p.availableQuantity <= 10).length;

  return (
    <div className="p-6 h-full flex flex-col">
          {dataLoading && !dashboardStats ? (
             <div className="flex justify-center items-center h-full">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700"></div>
             </div>
          ) : (
            <>
              <h2 className="text-xl font-bold text-slate-900 mb-6 shrink-0">Overview</h2>
              <div className="grid grid-cols-4 gap-6 mb-8 shrink-0">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                    <Package className="h-6 w-6 text-primary-700" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Available Products</div>
                    <div className="text-2xl font-bold text-slate-900">{availableProductsCount}</div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mr-4">
                    <Clock className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Products Low In Stock</div>
                    <div className="text-2xl font-bold text-slate-900">{lowStockProductsCount}</div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <CheckCircle className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recent Orders</div>
                    <div className="text-2xl font-bold text-slate-900">{dashboardStats?.totalOrders || 0}</div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                    <Truck className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Deliveries</div>
                    <div className="text-2xl font-bold text-slate-900">{dashboardStats?.activeDeliveries || 0}</div>
                  </div>
                </div>
              </div>
            </>
          )}
    </div>
  );
};

export default CustomerDashboard;
