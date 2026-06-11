import React, { useContext } from 'react';
import { User, Truck, Shield, MapPin, Award } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import driverImg from '../assets/driver.jpg';

const DriverProfile = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Driver Profile</h2>
          <p className="text-sm text-slate-600">Manage your employment information and vehicle details.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-y-auto">
         <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col items-center text-center">
               <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden mb-4 border-4 border-white shadow-lg">
                  <img src={driverImg} alt="Avatar" className="w-full h-full object-cover" />
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-1">{user?.email?.split('@')[0] || 'Driver Name'}</h3>
               <p className="text-sm text-slate-500 mb-4">{user?.email || 'driver@logistics.com'}</p>
               
               <div className="w-full flex justify-between px-4 py-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="text-center">
                     <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Rating</p>
                     <p className="text-lg font-black text-slate-900">4.9<span className="text-sm text-slate-400">/5</span></p>
                  </div>
                  <div className="w-px bg-slate-200"></div>
                  <div className="text-center">
                     <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Deliveries</p>
                     <p className="text-lg font-black text-slate-900">342</p>
                  </div>
               </div>
            </div>
         </div>
         
         <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
               <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <h3 className="font-bold text-slate-900 flex items-center">
                     <Shield className="w-4 h-4 mr-2 text-primary-600" /> License & Certification
                  </h3>
               </div>
               <div className="p-6 space-y-6 text-sm">
                  <div className="grid grid-cols-2 gap-6">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">License Number</label>
                        <p className="font-mono text-slate-900 font-bold">CDL-98432-XYZ</p>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Expiry Date</label>
                        <p className="text-slate-900 font-medium text-green-600">Oct 2028</p>
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
               <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <h3 className="font-bold text-slate-900 flex items-center">
                     <Truck className="w-4 h-4 mr-2 text-primary-600" /> Assigned Vehicle
                  </h3>
               </div>
               <div className="p-6 space-y-6 text-sm">
                  <div className="grid grid-cols-2 gap-6">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Vehicle Type</label>
                        <p className="text-slate-900 font-bold">Heavy-Duty Cargo Van</p>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Plate Number</label>
                        <p className="font-mono text-slate-900 font-bold uppercase">VXL-9942</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default DriverProfile;
