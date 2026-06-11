import React, { useContext, useEffect, useState } from 'react';
import { Navigation, MapPin, Truck, Phone, CheckCircle, AlertTriangle } from 'lucide-react';
import AppContext from '../context/AppContext';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';

const DriverCurrentDelivery = () => {
  const { deliveries, getMyDeliveries, completeDelivery, failDelivery, dataLoading } = useContext(AppContext);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    getMyDeliveries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeDelivery = deliveries?.find(d => d.status === 'IN_TRANSIT');

  if (dataLoading && !deliveries) return <LoadingState message="Checking active routes..." />;

  if (!activeDelivery) {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center">
        <EmptyState 
          icon={Navigation}
          title="No Active Navigation" 
          description="You don't have any deliveries currently in transit. Please start a delivery from your Assigned Deliveries list."
          action={
            <button className="mt-4 px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md text-sm font-semibold transition-colors">
              Go to Assigned Deliveries
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex-1 w-full flex flex-col h-full overflow-hidden bg-slate-50 relative">
      {/* Mock Map Area */}
      <div className="absolute inset-0 bg-slate-200 z-0">
         <div className="w-full h-full opacity-30" style={{ backgroundImage: 'linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
         
         <div className="absolute top-1/2 left-1/2 w-64 h-64 border-[16px] border-primary-200 rounded-full -translate-x-1/2 -translate-y-1/2 border-dashed animate-[spin_60s_linear_infinite]"></div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-primary-700">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg mb-2 relative">
               <div className="absolute inset-0 bg-primary-400 rounded-full animate-ping opacity-50"></div>
               <Navigation className="w-5 h-5" />
            </div>
         </div>
      </div>

      {/* Top Bar HUD */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-10 pointer-events-none">
         <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl p-4 shadow-lg flex items-center space-x-4 pointer-events-auto">
            <div className="bg-primary-100 p-3 rounded-full text-primary-600">
               <MapPin className="w-6 h-6" />
            </div>
            <div>
               <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Next Stop</p>
               <h3 className="text-lg font-black text-slate-900 leading-tight">{activeDelivery.order?.deliveryAddress || 'Customer Address'}</h3>
               <p className="text-sm font-semibold text-primary-600 mt-1">Active <span className="text-slate-400 font-normal">(ETA depends on traffic)</span></p>
            </div>
         </div>

         <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-xl px-6 py-3 shadow-lg pointer-events-auto flex items-center">
             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse mr-3"></div>
             <span className="text-white font-bold tracking-widest text-sm uppercase">GPS ACTIVE</span>
         </div>
      </div>

      {/* Bottom Control Sheet */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] rounded-t-3xl z-20 transition-transform">
         <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto my-3"></div>
         <div className="px-6 pb-8 pt-2">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
               <div>
                 <h2 className="text-xl font-bold text-slate-900">Delivery #{activeDelivery.trackingNumber || activeDelivery.id.substring(0,8)}</h2>
                 <p className="text-sm text-slate-500">Standard Delivery • {activeDelivery.totalWeight || '0'} kg</p>
               </div>
               <div className="flex space-x-2">
                  <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
                     <Phone className="w-5 h-5" />
                  </button>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <button 
                 onClick={async () => {
                   const reason = window.prompt("Please provide a reason for reporting an issue (e.g. Vehicle Breakdown, Customer Unavailable):");
                   if (reason) {
                     setIsProcessing(true);
                     try {
                       await failDelivery(activeDelivery.id, reason);
                       await getMyDeliveries();
                     } catch (err) {
                       alert("Failed to report issue.");
                     } finally {
                       setIsProcessing(false);
                     }
                   }
                 }}
                 disabled={isProcessing}
                 className="py-4 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-xl font-bold transition-colors flex flex-col items-center justify-center space-y-1 disabled:opacity-50"
               >
                 <AlertTriangle className="w-6 h-6" />
                 <span>Report Issue</span>
               </button>
               <button 
                 onClick={async () => {
                   if (window.confirm("Confirm delivery completion?")) {
                     setIsProcessing(true);
                     try {
                       await completeDelivery(activeDelivery.id);
                       await getMyDeliveries();
                     } catch (err) {
                       alert("Failed to complete delivery.");
                     } finally {
                       setIsProcessing(false);
                     }
                   }
                 }}
                 disabled={isProcessing}
                 className="py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-primary-600/30 flex flex-col items-center justify-center space-y-1 disabled:opacity-50"
               >
                 <CheckCircle className="w-6 h-6" />
                 <span>Complete Delivery</span>
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default DriverCurrentDelivery;
