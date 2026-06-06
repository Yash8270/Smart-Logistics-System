import { Outlet, useLocation } from 'react-router-dom';

const AuthLayout = () => {
  const location = useLocation();
  
  const isCenteredLayout = 
    location.pathname.includes('forgot-password') || 
    location.pathname.includes('reset-password');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/40 flex flex-col font-sans relative">
      {/* Top Navigation */}
      <div className={`w-full p-6 ${isCenteredLayout ? 'flex justify-center border-b border-slate-200 bg-slate-50/50' : 'absolute top-0 flex justify-start'}`}>
        <div className="flex items-center">
          <span className="text-xl font-bold text-primary-700">
            LogiRoute
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center">
          <Outlet />
        </div>
      </div>

      {/* Footer */}
      <div className={`border-t border-slate-200 py-6 px-6 ${isCenteredLayout ? 'bg-slate-50/50 text-center' : ''}`}>
        <div className={`max-w-7xl mx-auto flex flex-col ${isCenteredLayout ? 'items-center justify-center space-y-4' : 'md:flex-row justify-between items-center'} text-[11px] font-medium text-slate-500`}>
          {isCenteredLayout ? (
            <>
              <div className="font-bold text-sm text-primary-700">LogiRoute</div>
              <div>&copy; 2024 LogiRoute Optimization. All rights reserved.</div>
              <div className="flex space-x-6 pt-2">
                <a href="#" className="hover:text-slate-900">Privacy Policy</a>
                <a href="#" className="hover:text-slate-900">Terms of Service</a>
                <a href="#" className="hover:text-slate-900">Security</a>
              </div>
            </>
          ) : (
            <>
              <div className="mb-4 md:mb-0">
                &copy; 2024 LogiRoute Optimization. All rights reserved.
              </div>
              <div className="flex space-x-6">
                <a href="#" className="hover:text-slate-900">Privacy Policy</a>
                <a href="#" className="hover:text-slate-900">Terms of Service</a>
                <a href="#" className="hover:text-slate-900">Security</a>
                <a href="#" className="hover:text-slate-900">Cookie Settings</a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
