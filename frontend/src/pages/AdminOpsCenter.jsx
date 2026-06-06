import { useContext, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, Settings, Grid, Search, HelpCircle, CheckCircle, 
  LayoutDashboard, Map, MonitorSmartphone, BarChart2, Truck, Plus
} from 'lucide-react';
import AppContext from '../context/AppContext';

const AdminOpsCenter = () => {
  const { 
    deliveries, getDeliveries, 
    drivers, getDrivers,
    warehouses, getWarehouses,
    dashboardStats, getDashboardStats,
    dataLoading 
  } = useContext(AppContext);

  useEffect(() => {
    getDeliveries();
    getDrivers();
    getWarehouses();
    getDashboardStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col justify-between">
        <div>
          <div className="p-6">
            <h1 className="text-xl font-bold text-primary-700">Admin Ops Center</h1>
          </div>
          <div className="px-4 py-2">
            <div className="text-xs font-semibold text-slate-400 tracking-wider mb-4 uppercase px-4">Navigation</div>
            <nav className="space-y-1">
              <a href="#" className="flex items-center px-4 py-2.5 text-sm font-medium text-slate-900 bg-slate-100 rounded-md">
                <LayoutDashboard className="mr-3 h-5 w-5 text-slate-500" /> Dashboard
              </a>
              <a href="#" className="flex items-center px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-md transition-colors">
                <Map className="mr-3 h-5 w-5 text-primary-600" /> Control Tower
              </a>
              <a href="#" className="flex items-center px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-md transition-colors">
                <MonitorSmartphone className="mr-3 h-5 w-5 text-slate-500" /> Digital Twin
              </a>
              <a href="#" className="flex items-center px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-md transition-colors">
                <BarChart2 className="mr-3 h-5 w-5 text-slate-500" /> Analytics
              </a>
              <a href="#" className="flex items-center px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-md transition-colors">
                <Truck className="mr-3 h-5 w-5 text-slate-500" /> Fleet Settings
              </a>
            </nav>
          </div>
        </div>
        <div className="p-4 border-t border-slate-200 space-y-2">
          <a href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">
            <HelpCircle className="mr-3 h-5 w-5 text-slate-400" /> Help Center
          </a>
          <a href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">
            <CheckCircle className="mr-3 h-5 w-5 text-primary-600" /> System Status
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6">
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
            <button className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors">
              Deploy Fleet
            </button>
            <div className="flex items-center space-x-3 text-slate-500 border-l border-slate-200 pl-4">
              <button className="hover:text-slate-700"><Bell className="h-5 w-5" /></button>
              <button className="hover:text-slate-700"><Settings className="h-5 w-5" /></button>
              <button className="hover:text-slate-700"><Grid className="h-5 w-5" /></button>
              <div className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden ml-2 border border-slate-300">
                <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="User Avatar" className="h-full w-full object-cover" />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          {dataLoading && !dashboardStats ? (
             <div className="flex justify-center items-center h-full">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700"></div>
             </div>
          ) : (
          <>
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Operations Center</h2>
                <p className="text-sm text-slate-600">Monitoring {dashboardStats?.activeAssets || 0} active assets across Global North.</p>
              </div>
              <div className="flex space-x-3">
                <button className="px-4 py-1.5 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 shadow-sm">
                  Export Report
                </button>
                <button className="px-4 py-1.5 bg-primary-700 text-white rounded-md text-sm font-medium hover:bg-primary-800 shadow-sm">
                  Live Sync
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-[calc(100%-80px)]">
              {/* Left Column */}
              <div className="xl:col-span-3 flex flex-col space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Fleet Status</h3>
                  <span className="bg-primary-100 text-primary-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Live</span>
                </div>
                
                {deliveries && deliveries.length > 0 ? deliveries.slice(0, 3).map((delivery, i) => (
                  <div key={i} className={`bg-white border border-slate-200 rounded-lg p-4 shadow-sm relative overflow-hidden ${i === 0 ? 'bg-primary-50 border-primary-100' : ''}`}>
                    <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${delivery.status === 'DELAYED' ? 'bg-orange-500' : 'bg-primary-500'}`}></div>
                    <h4 className="font-bold text-slate-900 text-sm mb-1">{delivery.trackingNumber || `VXL-${9000 + i}`}</h4>
                    <p className="text-xs text-slate-500">{delivery.statusDescription || delivery.status}</p>
                  </div>
                )) : (
                  <>
                    <div className="bg-primary-50 border border-primary-100 rounded-lg p-4 shadow-sm relative overflow-hidden">
                       <div className="absolute top-4 right-4 w-2 h-2 bg-primary-500 rounded-full"></div>
                       <h4 className="font-bold text-slate-900 text-sm mb-1">VXL-9011</h4>
                       <div className="text-xs text-slate-500 font-mono flex items-center space-x-2">
                         <span>Berlin Hub</span> <span>→</span> <span>Munich Central</span>
                       </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm relative">
                       <div className="absolute top-4 right-4 w-2 h-2 bg-orange-500 rounded-full"></div>
                       <h4 className="font-bold text-slate-900 text-sm mb-1">TRK-2248</h4>
                       <p className="text-xs text-slate-500">Delay: Heavy Rain (15m)</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm relative">
                       <div className="absolute top-4 right-4 w-2 h-2 bg-primary-600 rounded-full"></div>
                       <h4 className="font-bold text-slate-900 text-sm mb-1">VXL-4482</h4>
                       <p className="text-xs text-slate-500 font-mono">Docking: Paris Terminal 2</p>
                    </div>
                  </>
                )}

                <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-200">
                  <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Driver Status</h3>
                  <a href="#" className="text-xs font-bold text-primary-700 hover:text-primary-800">View All</a>
                </div>

                <div className="space-y-4">
                  {drivers && drivers.length > 0 ? drivers.slice(0, 2).map((driver, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <div className="relative">
                        <img src={`https://i.pravatar.cc/150?u=${driver.id}`} alt="Driver" className="h-10 w-10 rounded-full object-cover border border-slate-200" />
                        <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${driver.status === 'RESTING' ? 'bg-orange-500' : 'bg-primary-500'}`}></div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{driver.name}</div>
                        <div className="text-xs text-slate-500">{driver.statusDescription || driver.status}</div>
                      </div>
                    </div>
                  )) : (
                    <>
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <img src="https://i.pravatar.cc/150?u=a042581f4e29026704b" alt="Driver" className="h-10 w-10 rounded-full object-cover border border-slate-200" />
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-primary-500 rounded-full border-2 border-white"></div>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">Marcus Thorne</div>
                          <div className="text-xs text-slate-500">On-route: Zone A-12</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <img src="https://i.pravatar.cc/150?u=a042581f4e29026704c" alt="Driver" className="h-10 w-10 rounded-full object-cover border border-slate-200" />
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-white"></div>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">Elena Rossi</div>
                          <div className="text-xs text-slate-500">Mandatory Rest (22m left)</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Middle Column */}
              <div className="xl:col-span-6 flex flex-col space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Warehouse Health</h3>
                      <p className="text-sm text-slate-500">Real-time throughput and storage capacity.</p>
                    </div>
                    <div className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200">
                      Global Avg: <span className="font-bold">{dashboardStats?.globalHealthAvg || '84'}%</span>
                    </div>
                  </div>
                  
                  {/* Donut Charts */}
                  <div className="grid grid-cols-4 gap-4 mt-8">
                    {(warehouses && warehouses.length > 0 ? warehouses.slice(0, 4) : [
                      { val: '92%', loc: 'Frankfurt North', diff: '+4% vs. Yesterday', color: 'border-primary-700', tColor: 'text-orange-500' },
                      { val: '70%', loc: 'London Gateway', diff: '-2% vs. Yesterday', color: 'border-primary-600', tColor: 'text-primary-700' },
                      { val: '50%', loc: 'Rotterdam Terminal', diff: 'Capacity Warning', color: 'border-primary-500', tColor: 'text-orange-500' },
                      { val: '85%', loc: 'Madrid Hub', diff: 'Optimal Flow', color: 'border-orange-500', tColor: 'text-primary-700' }
                    ]).map((stat, i) => {
                      const val = stat.val || `${stat.capacityUtilization || 0}%`;
                      const loc = stat.loc || stat.name;
                      const diff = stat.diff || stat.status;
                      const color = stat.color || (parseInt(val) > 80 ? 'border-primary-700' : 'border-orange-500');
                      const tColor = stat.tColor || 'text-slate-500';
                      
                      return (
                        <div key={i} className="text-center flex flex-col items-center">
                          <div className={`w-20 h-20 rounded-full border-[6px] ${color} flex items-center justify-center mb-4`}>
                            <div className="flex flex-col items-center">
                               <span className="text-xl font-bold text-slate-900 leading-none">{val}</span>
                               <span className="text-[9px] font-bold text-slate-400 mt-0.5">LOAD</span>
                            </div>
                          </div>
                          <div className="text-xs font-bold text-slate-800 leading-tight mb-1">{loc}</div>
                          <div className={`text-[10px] font-semibold ${tColor}`}>{diff}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-md font-bold text-slate-900">Route Congestion Index</h3>
                    <div className="flex items-center space-x-3 text-xs font-medium text-slate-500">
                       <span className="flex items-center"><span className="w-3 h-3 bg-slate-200 rounded-sm mr-1"></span> Low</span>
                       <span className="flex items-center"><span className="w-3 h-3 bg-primary-500 rounded-sm mr-1"></span> Med</span>
                       <span className="flex items-center"><span className="w-3 h-3 bg-orange-500 rounded-sm mr-1"></span> High</span>
                    </div>
                  </div>
                  <div className="flex-1 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center">
                    <p className="text-slate-400 text-sm">Congestion map rendering...</p>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="xl:col-span-3 flex flex-col">
                 <div className="mb-4">
                    <h3 className="text-xs font-bold text-slate-900 tracking-wider flex items-center">
                      <span className="text-orange-500 mr-2">⚠</span> REAL-TIME ALERTS
                    </h3>
                    <div className="text-[10px] font-semibold text-slate-500 ml-6 uppercase">
                      {dashboardStats?.criticalAlerts || 3} Critical | {dashboardStats?.warningAlerts || 12} Warnings
                    </div>
                 </div>

                 <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                   {dashboardStats?.alerts ? dashboardStats.alerts.map((alert, i) => (
                     <div key={i} className={`bg-white border-l-4 ${alert.type === 'CRITICAL' ? 'border-red-500' : 'border-orange-500'} rounded-r-lg p-4 shadow-sm border-y border-r border-slate-200`}>
                        <div className="flex justify-between text-[10px] font-bold mb-1">
                          <span className={alert.type === 'CRITICAL' ? 'text-red-600 uppercase' : 'text-orange-500 uppercase'}>{alert.title}</span>
                          <span className="text-slate-400">{alert.time}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mb-1">{alert.subject}</h4>
                        <p className="text-xs text-slate-600 mb-3">{alert.description}</p>
                     </div>
                   )) : (
                     <>
                       <div className="bg-white border-l-4 border-red-500 rounded-r-lg p-4 shadow-sm border-y border-r border-slate-200">
                          <div className="flex justify-between text-[10px] font-bold mb-1">
                            <span className="text-red-600 uppercase">Critical Impact</span>
                            <span className="text-slate-400">08:42:01</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 mb-1">Temp Sensor Failure</h4>
                          <p className="text-xs text-slate-600 mb-3">Vehicle VXL-9011 (Cold Chain) reporting sensor malfunction in Unit 3.</p>
                          <div className="flex space-x-3 text-xs font-bold">
                             <button className="text-red-600 hover:text-red-700">EMERGENCY CALL</button>
                             <button className="text-slate-500 hover:text-slate-700">DISMISS</button>
                          </div>
                       </div>
                       <div className="bg-white border-l-4 border-orange-500 rounded-r-lg p-4 shadow-sm border-y border-r border-slate-200">
                          <div className="flex justify-between text-[10px] font-bold mb-1">
                            <span className="text-orange-500 uppercase">Route Delay</span>
                            <span className="text-slate-400">08:38:15</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 mb-1">Port Congestion Warning</h4>
                          <p className="text-xs text-slate-600">Antwerp Port reporting 4hr average delay for inbound freight.</p>
                       </div>
                       <div className="bg-white border-l-4 border-primary-600 rounded-r-lg p-4 shadow-sm border-y border-r border-slate-200">
                          <div className="flex justify-between text-[10px] font-bold mb-1">
                            <span className="text-primary-700 uppercase">System Info</span>
                            <span className="text-slate-400">08:30:00</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 mb-1">A.I. Reroute Optimized</h4>
                          <p className="text-xs text-slate-600">Sector 4 routes recalculated. Estimated fuel savings: 14%.</p>
                       </div>
                       <div className="bg-white border-l-4 border-orange-500 rounded-r-lg p-4 shadow-sm border-y border-r border-slate-200">
                          <div className="flex justify-between text-[10px] font-bold mb-1">
                            <span className="text-orange-500 uppercase">Hardware</span>
                            <span className="text-slate-400">08:12:44</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 mb-1">Low Battery: Drone 42</h4>
                          <p className="text-xs text-slate-600">Docking initiated at Frankfurt Hub 2.</p>
                       </div>
                     </>
                   )}
                 </div>
              </div>
            </div>
          </>
          )}
          {/* Floating Action Button */}
          <button className="absolute bottom-6 right-6 w-12 h-12 bg-primary-700 text-white rounded-md shadow-lg flex items-center justify-center hover:bg-primary-800 transition-colors">
             <Plus className="w-6 h-6" />
          </button>
        </main>
      </div>
    </div>
  );
};

export default AdminOpsCenter;
