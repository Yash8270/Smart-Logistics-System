import React, { useState, useContext, useEffect } from 'react';
import { Search, MapPin, Truck, CheckCircle, Clock, Package } from 'lucide-react';
import AppContext from '../context/AppContext';

const CustomerTrackDelivery = () => {
  const { orders, getMyOrders } = useContext(AppContext);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    getMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTrack = (e) => {
    e.preventDefault();
    if(trackingNumber.trim()) {
      setSearched(true);
      const found = orders?.find(o => 
        o.trackingNumber?.toLowerCase() === trackingNumber.toLowerCase() || 
        o.id === trackingNumber
      );
      setTrackedOrder(found || null);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Track Delivery</h2>
          <p className="text-sm text-slate-600">Enter your tracking number to see real-time updates.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-8 shrink-0">
         <form onSubmit={handleTrack} className="flex max-w-2xl mx-auto space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="text" 
                value={trackingNumber}
                onChange={e => setTrackingNumber(e.target.value)}
                placeholder="Enter Tracking Number" 
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-lg uppercase"
              />
            </div>
            <button type="submit" className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-bold transition-colors shadow-md">
              Track
            </button>
         </form>
      </div>

      {searched && !trackedOrder && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
           <Package className="w-16 h-16 text-slate-300 mb-4" />
           <h3 className="text-lg font-bold text-slate-700">Order Not Found</h3>
           <p className="text-sm text-slate-500">We couldn't find an order with tracking number "{trackingNumber}".</p>
        </div>
      )}

      {searched && trackedOrder && (
        <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm p-8 max-w-4xl mx-auto w-full flex flex-col md:flex-row gap-12 overflow-y-auto">
           <div className="flex-1 space-y-8">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Status</h3>
                <div className="text-2xl font-bold text-primary-600 flex items-center">
                  {trackedOrder.status === 'DELIVERED' ? <CheckCircle className="w-6 h-6 mr-2" /> : <Truck className="w-6 h-6 mr-2" />}
                  {trackedOrder.status}
                </div>
              </div>

              <div className="space-y-4 relative">
                 <div className="flex items-start">
                    <div className="w-8 flex flex-col items-center">
                       <div className="w-4 h-4 rounded-full bg-green-500 z-10"></div>
                       {trackedOrder.status !== 'CREATED' && <div className="w-0.5 h-12 bg-green-500"></div>}
                    </div>
                    <div className="pb-4 ml-4">
                       <h4 className="font-bold text-slate-900">Order Created</h4>
                       <p className="text-xs text-slate-500">{trackedOrder.createdAt ? new Date(trackedOrder.createdAt).toLocaleString() : 'N/A'}</p>
                    </div>
                 </div>
                 
                 {trackedOrder.status !== 'CREATED' && (
                 <div className="flex items-start">
                    <div className="w-8 flex flex-col items-center">
                       <div className={`w-4 h-4 rounded-full z-10 ${['DELIVERED'].includes(trackedOrder.status) ? 'bg-green-500' : 'bg-primary-500 shadow-[0_0_10px_rgba(14,165,233,0.5)]'}`}></div>
                       {['DELIVERED'].includes(trackedOrder.status) && <div className="w-0.5 h-12 bg-green-500"></div>}
                    </div>
                    <div className="pb-4 ml-4">
                       <h4 className={`font-bold ${['DELIVERED'].includes(trackedOrder.status) ? 'text-slate-900' : 'text-primary-700'}`}>In Transit</h4>
                       <p className="text-xs text-slate-500">Last known location: {trackedOrder.pickupAddress}</p>
                    </div>
                 </div>
                 )}

                 {['DELIVERED'].includes(trackedOrder.status) && (
                 <div className="flex items-start">
                    <div className="w-8 flex flex-col items-center">
                       <div className="w-4 h-4 rounded-full bg-green-500 z-10 border-2 border-green-500"></div>
                    </div>
                    <div className="ml-4">
                       <h4 className="font-bold text-green-600">Delivered</h4>
                       <p className="text-xs text-slate-500">{trackedOrder.actualDeliveryTime ? new Date(trackedOrder.actualDeliveryTime).toLocaleString() : 'N/A'}</p>
                    </div>
                 </div>
                 )}
              </div>
           </div>
           
           <div className="flex-1 bg-slate-50 rounded-xl border border-slate-200 p-6 flex flex-col">
              <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">Shipment Details</h3>
              <div className="space-y-4 text-sm">
                 <div className="flex justify-between">
                    <span className="text-slate-500">Tracking Number</span>
                    <span className="font-mono font-bold text-slate-900 uppercase">{trackedOrder.trackingNumber || trackedOrder.id.substring(0,8)}</span>
                 </div>
                 <div className="flex justify-between">
                    <span className="text-slate-500">Pickup</span>
                    <span className="font-bold text-slate-900 text-right max-w-[200px] truncate">{trackedOrder.pickupAddress || 'N/A'}</span>
                 </div>
                 <div className="flex justify-between">
                    <span className="text-slate-500">Delivery</span>
                    <span className="font-bold text-slate-900 text-right max-w-[200px] truncate">{trackedOrder.deliveryAddress || 'N/A'}</span>
                 </div>
                 <div className="flex justify-between">
                    <span className="text-slate-500">Weight</span>
                    <span className="font-bold text-slate-900">{trackedOrder.totalWeight || 0} kg</span>
                 </div>
                 <div className="flex justify-between border-t border-slate-200 pt-3 mt-3">
                    <span className="text-slate-500">Estimated ETA</span>
                    <span className="font-bold text-primary-700">{trackedOrder.estimatedDeliveryTime ? new Date(trackedOrder.estimatedDeliveryTime).toLocaleString() : 'Pending'}</span>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CustomerTrackDelivery;
