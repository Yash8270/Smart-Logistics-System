import React, { useContext } from 'react';
import { User, Mail, MapPin, Phone, Shield } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import customerImg from '../assets/customer.jpg';

const CustomerProfile = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Profile</h2>
          <p className="text-sm text-slate-600">Manage your personal information.</p>
        </div>
        <button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md text-sm font-semibold transition-colors shadow-sm">
          Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-y-auto">
         <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col items-center text-center">
               <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden mb-4 border-4 border-white shadow-lg">
                  <img src={customerImg} alt="Avatar" className="w-full h-full object-cover" />
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-1">{user?.email?.split('@')[0] || 'Customer'}</h3>
               <p className="text-sm text-slate-500 mb-4">{user?.email || 'customer@example.com'}</p>
               <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold uppercase tracking-wider flex items-center">
                  <Shield className="w-3 h-3 mr-1" /> Verified Account
               </span>
            </div>
         </div>
         
         <div className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
               <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <h3 className="font-bold text-slate-900">Personal Details</h3>
               </div>
               <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Full Name</label>
                        <div className="flex items-center text-slate-900 font-medium">
                           <User className="w-5 h-5 text-slate-400 mr-3" />
                           {user?.email?.split('@')[0] || 'John Doe'}
                        </div>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Email Address</label>
                        <div className="flex items-center text-slate-900 font-medium">
                           <Mail className="w-5 h-5 text-slate-400 mr-3" />
                           {user?.email || 'customer@example.com'}
                        </div>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Phone Number</label>
                        <div className="flex items-center text-slate-900 font-medium">
                           <Phone className="w-5 h-5 text-slate-400 mr-3" />
                           +1 (555) 123-4567
                        </div>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Default Address</label>
                        <div className="flex items-center text-slate-900 font-medium">
                           <MapPin className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
                           123 Logistics Way, Suite 100, New York, NY 10001
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
