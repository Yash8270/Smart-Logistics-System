import React, { useContext } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  Bell, Settings, Package, Clock, MapPin,
  LayoutDashboard, User, LogOut
} from 'lucide-react';
import AuthContext from '../context/AuthContext';
import customerImg from '../assets/customer.jpg';

const CustomerLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout_fxn, user } = useContext(AuthContext);
  const [showProfile, setShowProfile] = React.useState(false);
  const profileRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/customer/products', icon: Package },
    { name: 'Create Order', path: '/customer/create-order', icon: MapPin },
    { name: 'My Orders', path: '/customer/orders', icon: Package },
    { name: 'Track Delivery', path: '/customer/track-delivery', icon: Clock },
    { name: 'Notifications', path: '/customer/notifications', icon: Bell },
    { name: 'Profile', path: '/customer/profile', icon: User },
    { name: 'Settings', path: '/customer/settings', icon: Settings }
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col justify-between shrink-0">
        <div className="flex flex-col h-full overflow-y-auto">
          <div className="p-6 shrink-0">
            <h1 className="text-xl font-bold text-primary-700">Customer Portal</h1>
          </div>
          <div className="px-4 py-2 flex-1">
            <div className="text-xs font-semibold text-slate-400 tracking-wider mb-4 uppercase px-4">Menu</div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                // Ensure partial match for active state for sub-routes, except for exact matches needed
                const isActive = item.path === '/customer/dashboard' 
                  ? location.pathname === item.path
                  : location.pathname.startsWith(item.path);
                  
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
          <button onClick={logout_fxn} className="w-full flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 h-16 shrink-0 flex items-center justify-between px-6 w-full">
          <div className="text-sm font-semibold text-slate-700">Welcome back</div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/customer/create-order')}
              className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            >
              New Request
            </button>
            <div className="flex items-center space-x-3 text-slate-500 border-l border-slate-200 pl-4">
              <button className="hover:text-slate-700"><Bell className="h-5 w-5" /></button>
              <div className="relative ml-2" ref={profileRef}>
                <button 
                  className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  onClick={() => setShowProfile(!showProfile)}
                >
                  <img src={customerImg} alt="Customer Avatar" className="h-full w-full object-cover" />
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
    </div>
  );
};

export default CustomerLayout;
