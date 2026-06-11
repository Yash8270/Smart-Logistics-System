import React, { useState } from 'react';
import { Bell, Lock, Globe, CreditCard, Save } from 'lucide-react';

const CustomerSettings = () => {
  const [activeTab, setActiveTab] = useState('notifications');

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Settings</h2>
          <p className="text-sm text-slate-600">Manage your preferences and configurations.</p>
        </div>
        <button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md text-sm font-semibold transition-colors shadow-sm flex items-center">
          <Save className="w-4 h-4 mr-2" /> Save Changes
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden bg-white border border-slate-200 rounded-xl shadow-sm">
         {/* Sidebar Tabs */}
         <div className="w-64 border-r border-slate-200 bg-slate-50 p-4 space-y-1 shrink-0">
            <button 
              onClick={() => setActiveTab('notifications')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-bold rounded-md transition-colors ${activeTab === 'notifications' ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
            >
              <Bell className="w-5 h-5 mr-3" /> Notifications
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-bold rounded-md transition-colors ${activeTab === 'security' ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
            >
              <Lock className="w-5 h-5 mr-3" /> Security
            </button>
            <button 
              onClick={() => setActiveTab('billing')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-bold rounded-md transition-colors ${activeTab === 'billing' ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
            >
              <CreditCard className="w-5 h-5 mr-3" /> Billing
            </button>
            <button 
              onClick={() => setActiveTab('preferences')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-bold rounded-md transition-colors ${activeTab === 'preferences' ? 'bg-primary-100 text-primary-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
            >
              <Globe className="w-5 h-5 mr-3" /> Preferences
            </button>
         </div>

         {/* Tab Content */}
         <div className="flex-1 p-8 overflow-y-auto">
            {activeTab === 'notifications' && (
              <div className="max-w-2xl">
                 <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-200 pb-2">Notification Preferences</h3>
                 <div className="space-y-6">
                    <div className="flex items-center justify-between">
                       <div>
                          <h4 className="font-bold text-slate-900">Email Notifications</h4>
                          <p className="text-sm text-slate-500">Receive order updates via email</p>
                       </div>
                       <div className="w-12 h-6 bg-primary-600 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 bg-white w-4 h-4 rounded-full"></div>
                       </div>
                    </div>
                    <div className="flex items-center justify-between">
                       <div>
                          <h4 className="font-bold text-slate-900">SMS Alerts</h4>
                          <p className="text-sm text-slate-500">Receive text messages for out-for-delivery packages</p>
                       </div>
                       <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full shadow"></div>
                       </div>
                    </div>
                    <div className="flex items-center justify-between">
                       <div>
                          <h4 className="font-bold text-slate-900">Promotional Emails</h4>
                          <p className="text-sm text-slate-500">Receive offers and logistics news</p>
                       </div>
                       <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                          <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full shadow"></div>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {activeTab !== 'notifications' && (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                 <Lock className="w-16 h-16 mb-4 opacity-50" />
                 <h3 className="text-lg font-bold text-slate-600 mb-2">Configure {activeTab}</h3>
                 <p className="text-sm text-center max-w-sm">Use the settings panel to configure your account preferences. Form implementation pending.</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default CustomerSettings;
