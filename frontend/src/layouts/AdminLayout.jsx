import React, { useState, useContext, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { 
  Bell, Settings, Grid, Search, HelpCircle, CheckCircle, 
  LayoutDashboard, Map, MonitorSmartphone, BarChart2, Truck,
  Users, Box, Package, ClipboardList, X, LogOut
} from 'lucide-react';
import AppContext from '../context/AppContext';
import AuthContext from '../context/AuthContext';
import adminImg from '../assets/admin.jpg';

const AdminLayout = () => {
  const location = useLocation();
  const { 
    deployFleet, 
    getDrivers, 
    getDeliveries, 
    getDashboardStats, 
    getControlTowerTelemetry,
    getWarehouses,
    autoSync,
    setAutoSync,
    refreshDashboardData
  } = useContext(AppContext);
  const { logout_fxn, user } = useContext(AuthContext);

  const [showDeployModal, setShowDeployModal] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [toast, setToast] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const settingsRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    let interval;
    if (autoSync) {
      interval = setInterval(() => {
        refreshDashboardData();
      }, 30000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoSync, refreshDashboardData]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setShowSettings(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Control Tower', path: '/admin/control-tower', icon: Map },
    { name: 'Digital Twin', path: '/admin/digital-twin', icon: MonitorSmartphone },
    { name: 'Intelligence', path: '/admin/intelligence', icon: BarChart2 },
    { name: 'Routes', path: '/admin/routes', icon: Truck },
    { name: 'Drivers', path: '/admin/drivers', icon: Users },
    { name: 'Warehouses', path: '/admin/warehouses', icon: Box },
    { name: 'Products', path: '/admin/products', icon: Package },
    { name: 'Inventory', path: '/admin/inventory', icon: ClipboardList },
    { name: 'Deliveries', path: '/admin/deliveries', icon: Package }
  ];

  const handleDeployClick = () => {
    setShowDeployModal(true);
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const handleDeployConfirm = async () => {
    setDeploying(true);
    try {
      const response = await deployFleet();
      
      if (response.assignedDeliveries === 0 && response.assignedDrivers === 0) {
        if (response.remainingDeliveries === 0) {
          showToast('No pending deliveries available', 'error');
        } else {
          showToast('No available drivers found', 'error');
        }
      } else {
        showToast(`Fleet deployed successfully: ${response.assignedDeliveries} deliveries assigned to ${response.assignedDrivers} drivers`, 'success');
        
        // Auto refresh state globally
        Promise.all([
          getDrivers(),
          getDeliveries(),
          getDashboardStats(),
          getControlTowerTelemetry(),
          getWarehouses()
        ]).catch(err => console.error("Error refreshing data after deploy", err));
      }
    } catch (err) {
      showToast('Failed to deploy fleet. Check server connection.', 'error');
      console.error(err);
    } finally {
      setDeploying(false);
      setShowDeployModal(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden relative">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col justify-between shrink-0">
        <div className="flex flex-col h-full overflow-y-auto">
          <div className="p-6 shrink-0">
            <h1 className="text-xl font-bold text-primary-700">Admin Ops Center</h1>
          </div>
          <div className="px-4 py-2 flex-1">
            <div className="text-xs font-semibold text-slate-400 tracking-wider mb-4 uppercase px-4">Navigation</div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.name}
                    to={item.path} 
                    className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-md transition-colors ${
                      isActive 
                        ? 'text-slate-900 bg-slate-100' 
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-primary-600' : 'text-slate-500'}`} /> 
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
        <div className="p-4 border-t border-slate-200 space-y-2 shrink-0">
          <a href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">
            <HelpCircle className="mr-3 h-5 w-5 text-slate-400" /> Help Center
          </a>
          <a href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">
            <CheckCircle className="mr-3 h-5 w-5 text-primary-600" /> System Status
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full relative">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 h-16 shrink-0 flex items-center justify-between px-6 w-full">
          <div className="flex items-center space-x-6">
            <a href="#" className="text-sm font-semibold text-slate-500 hover:text-slate-900">Global View</a>
            <a href="#" className="text-sm font-semibold text-primary-700 border-b-2 border-primary-700 pb-5 translate-y-2.5">Critical Alerts</a>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search fleet..." 
                className="pl-9 pr-4 py-1.5 border border-slate-200 bg-slate-50 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64"
              />
            </div>
            <button 
              onClick={handleDeployClick}
              disabled={deploying}
              className="bg-primary-500 hover:bg-primary-600 disabled:opacity-70 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            >
              {deploying ? 'Deploying...' : 'Deploy Fleet'}
            </button>
            <div className="flex items-center space-x-3 text-slate-500 border-l border-slate-200 pl-4">
              <button className="hover:text-slate-700"><Bell className="h-5 w-5" /></button>
              <div className="relative" ref={settingsRef}>
                <button 
                  className={`hover:text-slate-700 transition-colors ${showSettings ? 'text-primary-600' : ''}`}
                  onClick={() => setShowSettings(!showSettings)}
                >
                  <Settings className="h-5 w-5" />
                </button>
                {showSettings && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg border border-slate-200 z-50">
                    <div className="py-2 px-4 border-b border-slate-100">
                      <h4 className="text-sm font-bold text-slate-800">Admin Settings</h4>
                    </div>
                    <div className="py-2">
                      <label className="flex items-center justify-between px-4 py-2 hover:bg-slate-50 cursor-pointer">
                        <span className="text-sm font-medium text-slate-700">Auto Sync (30s)</span>
                        <div className={`w-10 h-5 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${autoSync ? 'bg-primary-500' : 'bg-slate-300'}`}>
                          <div 
                            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${autoSync ? 'translate-x-4' : 'translate-x-0'}`} 
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setAutoSync(!autoSync);
                            }}
                          />
                        </div>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative ml-2" ref={profileRef}>
                <button 
                  className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  onClick={() => setShowProfile(!showProfile)}
                >
                  <img src={adminImg} alt="Admin Avatar" className="h-full w-full object-cover" />
                </button>
                {showProfile && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-slate-200 z-50">
                    <div className="py-3 px-4 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-800">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <button 
                        onClick={() => logout_fxn()}
                        className="w-full text-left px-4 py-2 text-sm font-medium text-red-600 hover:bg-slate-50 flex items-center"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>

      {/* Deploy Fleet Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md flex flex-col">
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Deploy Fleet</h3>
              <p className="text-sm text-slate-600">Assign available drivers to pending deliveries?</p>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end space-x-3 bg-slate-50 rounded-b-xl">
              <button 
                onClick={() => setShowDeployModal(false)}
                disabled={deploying}
                className="px-4 py-2 text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md font-semibold text-sm transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeployConfirm}
                disabled={deploying}
                className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-70 rounded-md font-semibold text-sm transition-colors flex items-center"
              >
                {deploying ? 'Deploying...' : 'Deploy'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-4 py-3 rounded-md shadow-lg border text-sm font-semibold flex items-center z-50 ${
          toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'
        }`}>
          {toast.message}
          <button onClick={() => setToast(null)} className="ml-4 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminLayout;
