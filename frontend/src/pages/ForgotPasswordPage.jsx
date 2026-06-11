import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, ChevronLeft, RefreshCcw, CheckCircle } from 'lucide-react';
import AuthContext from '../context/AuthContext';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { forgotPassword_fxn } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    try {
      await forgotPassword_fxn(email);
      setSubmitted(true);
    } catch (error) {
      // Still show submitted to prevent email enumeration, or show error if preferred.
      // Usually security best practice is to show success message either way.
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white py-10 px-6 shadow-xl rounded-xl sm:px-12 border border-slate-200"
    >
      <div className="flex flex-col items-center">
        <div className="bg-primary-500 p-3 rounded-xl mb-6 shadow-sm">
          <RefreshCcw className="h-6 w-6 text-white" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Forgot Password?</h2>
        <p className="text-sm text-slate-600 mb-8 text-center">
          Enter your email to receive a reset link
        </p>

        {submitted ? (
          <div className="w-full text-center p-4 bg-green-50 border border-green-200 rounded-lg mb-6">
            <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm text-green-800 font-semibold">
              If an account exists with {email}, you will receive a password reset link shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 w-full">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full pl-10 px-3 py-2.5 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-700 hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-70"
              >
                {loading ? 'Sending...' : 'Send Reset Link'} <ArrowRight className="ml-2 h-4 w-4" />
              </motion.button>
            </div>
          </form>
        )}

        <div className="mt-8 text-center text-sm border-t border-slate-200 pt-6 w-full">
          <Link to="/auth/login" className="font-medium text-slate-600 hover:text-slate-900 flex items-center justify-center">
            <ChevronLeft className="h-4 w-4 mr-1" /> Back to Login
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ForgotPasswordPage;
