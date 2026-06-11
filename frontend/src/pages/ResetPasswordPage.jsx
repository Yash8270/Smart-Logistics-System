import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, ChevronLeft, ShieldCheck, RefreshCcw } from 'lucide-react';
import { useState, useContext } from 'react';
import toast from 'react-hot-toast';
import AuthContext from '../context/AuthContext';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const { resetPassword_fxn } = useContext(AuthContext);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid or missing reset token.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword_fxn(token, password);
      toast.success('Password reset successfully!');
      navigate('/auth/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Token may be expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white py-10 px-8 shadow-xl rounded-xl sm:px-12 border border-slate-200 w-full"
      >
        <div className="flex flex-col items-center">
          <div className="bg-primary-50 p-3 rounded-xl mb-6 shadow-sm border border-primary-100">
            <RefreshCcw className="h-6 w-6 text-primary-700" />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">Set New Password</h2>
          <p className="text-sm text-slate-600 mb-6 text-center px-4">
            Your new password must be different from previously used passwords for security.
          </p>

          {error && (
            <div className="w-full mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 w-full">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2.5 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm pr-10 text-slate-900"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                  )}
                </button>
              </div>
              <div className="mt-2 flex items-center space-x-4 text-xs text-slate-500">
                <div className="flex items-center">
                  <svg className="w-3.5 h-3.5 mr-1 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  8+ characters
                </div>
                <div className="flex items-center">
                  <svg className="w-3.5 h-3.5 mr-1 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  1 special
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2.5 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm pr-10 text-slate-900"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-700 hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-70"
              >
                {loading ? 'Resetting...' : 'Reset Password'} <ArrowRight className="ml-2 h-4 w-4" />
              </motion.button>
            </div>
          </form>

          <div className="mt-8 text-center text-sm border-t border-slate-200 pt-6 w-full">
            <Link to="/auth/login" className="font-medium text-slate-700 hover:text-slate-900 flex items-center justify-center">
              <ChevronLeft className="h-4 w-4 mr-1" /> Back to Login
            </Link>
          </div>
        </div>
      </motion.div>

      <div className="mt-6 flex items-center text-xs font-medium text-slate-500">
        <ShieldCheck className="h-4 w-4 mr-1.5" />
        Secure 256-bit encrypted connection
      </div>
    </div>
  );
};

export default ResetPasswordPage;
