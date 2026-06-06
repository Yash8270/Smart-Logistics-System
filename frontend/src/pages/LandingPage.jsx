import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, Shield, Zap, TrendingUp, ChevronRight, Activity, Map, Cpu, PlayCircle, CheckCircle2, User } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="bg-slate-50 min-h-screen font-sans">
      {/* Navbar */}
      <nav className="bg-slate-50 border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-primary-700">
                LogiRoute
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#" className="text-slate-600 hover:text-primary-700 text-sm font-medium">Product</a>
              <a href="#" className="text-slate-600 hover:text-primary-700 text-sm font-medium">Solutions</a>
              <a href="#" className="text-slate-600 hover:text-primary-700 text-sm font-medium">Pricing</a>
              <a href="#" className="text-slate-600 hover:text-primary-700 text-sm font-medium">Resources</a>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/auth/login" className="text-slate-600 font-medium text-sm hover:text-primary-700">
                Login
              </Link>
              <Link
                to="/auth/register"
                className="bg-primary-700 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-primary-800 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold mb-6 border border-primary-100">
                <span className="w-2 h-2 rounded-full bg-primary-500 mr-2 animate-pulse"></span>
                V2.4 NOW LIVE - Next-gen route AI is here
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-tight mb-6">
                The Mathematical Edge in <span className="text-primary-700">Global Logistics.</span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 max-w-lg">
                Optimize your entire fleet with enterprise-grade algorithms. Reduce fuel costs by 30% and delivery times by 25% with the industry's most precise routing engine.
              </p>
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <Link
                  to="/auth/register"
                  className="bg-primary-700 text-white px-6 py-3 rounded-md font-medium text-sm hover:bg-primary-800 transition-colors text-center"
                >
                  Start Optimization
                </Link>
                <a
                  href="#demo"
                  className="bg-white text-slate-700 border border-slate-300 px-6 py-3 rounded-md font-medium text-sm hover:bg-slate-50 transition-colors flex items-center justify-center shadow-sm"
                >
                  <PlayCircle className="mr-2 h-4 w-4" /> Watch Demo
                </a>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="aspect-square bg-slate-200 rounded-xl flex items-center justify-center relative overflow-hidden shadow-2xl">
                {/* Simulated 3D Globe Image */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900"></div>
                <Globe className="w-full h-full text-slate-500 absolute opacity-30" strokeWidth={0.5} />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent"></div>
                {/* Glowing nodes */}
                <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,1)]"></div>
                <div className="absolute bottom-1/3 right-1/4 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,1)]"></div>
                <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-primary-400 rounded-full shadow-[0_0_10px_rgba(45,212,191,1)]"></div>
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                  <path d="M 25 25 Q 50 10 75 66" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.2" className="animate-[dash_5s_linear_infinite]" />
                  <path d="M 25 25 Q 30 50 66 50" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.2" />
                </svg>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-12 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-slate-100">
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="text-3xl font-bold text-slate-900 mb-1">50M+</div>
              <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Routes Optimized</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
              <div className="text-3xl font-bold text-slate-900 mb-1">30%</div>
              <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Fuel Costs Saved</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <div className="text-3xl font-bold text-slate-900 mb-1">99.9%</div>
              <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">On-Time Accuracy</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
              <div className="text-3xl font-bold text-slate-900 mb-1">12k+</div>
              <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Fleets Managed</div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">Engineered for Precision</h2>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto">Our platform combines advanced heuristics with real-time data ingestion to solve the world's most complex logistics problems.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'AI Route Planning', icon: Map, desc: 'Multi-stop optimization using deep reinforcement learning that adapts to traffic patterns and delivery windows instantly.' },
              { title: 'Real-time Tracking', icon: Activity, desc: 'End-to-end visibility with sub-meter GPS accuracy. Monitor vehicle health and driver behavior from a unified control tower.' },
              { title: 'Fleet Optimization', icon: Cpu, desc: 'Intelligent load balancing and vehicle assignment to maximize asset utilization and minimize empty-mile overhead.' }
            ].map((feature, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-xl shadow-sm border border-slate-200"
              >
                <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center text-primary-700 mb-6">
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Command Center Preview */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 items-center">
             <div className="lg:col-span-1">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Command Center</h2>
                <p className="text-slate-600 mb-8">
                  Manage your global operations from a single pane of glass. High-density data tables and interactive charts provide actionable intelligence in seconds.
                </p>
                <ul className="space-y-4">
                  {['Dynamic Capacity Monitoring', 'Automated Dispatching', 'Predictive Delay Analytics'].map((item, i) => (
                    <li key={i} className="flex items-center text-sm font-medium text-slate-700">
                      <CheckCircle2 className="w-5 h-5 text-primary-600 mr-3" />
                      {item}
                    </li>
                  ))}
                </ul>
             </div>
             <div className="lg:col-span-2">
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-xl shadow-xl border border-slate-200 p-6 relative overflow-hidden"
                >
                   <div className="flex justify-between items-center mb-8">
                      <div className="flex space-x-2">
                         <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                         <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                         <div className="w-3 h-3 rounded-full bg-primary-400"></div>
                      </div>
                      <div className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded border border-blue-100 font-medium">Fleet Status: Operational</div>
                   </div>
                   
                   <div className="mb-6">
                      <div className="text-xs text-slate-500 font-semibold mb-1">Weekly Efficiency Trend</div>
                      <div className="text-2xl font-bold text-primary-700 mb-4">+14.2%</div>
                      <div className="flex items-end space-x-2 h-32">
                         <div className="bg-primary-300 w-1/6 rounded-t-sm" style={{ height: '40%' }}></div>
                         <div className="bg-primary-400 w-1/6 rounded-t-sm" style={{ height: '65%' }}></div>
                         <div className="bg-primary-500 w-1/6 rounded-t-sm" style={{ height: '90%' }}></div>
                         <div className="bg-primary-300 w-1/6 rounded-t-sm" style={{ height: '55%' }}></div>
                         <div className="bg-amber-300 w-1/6 rounded-t-sm" style={{ height: '45%' }}></div>
                         <div className="bg-primary-400 w-1/6 rounded-t-sm" style={{ height: '80%' }}></div>
                         <div className="bg-primary-600 w-1/6 rounded-t-sm" style={{ height: '100%' }}></div>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="border border-slate-100 rounded-lg p-4 text-center bg-slate-50">
                         <Activity className="w-5 h-5 text-amber-600 mx-auto mb-2" />
                         <div className="text-xs text-slate-500 font-medium mb-1">Active Assets</div>
                         <div className="text-lg font-bold text-slate-900">1,482</div>
                      </div>
                      <div className="border border-slate-100 rounded-lg p-4 text-center bg-slate-50">
                         <TrendingUp className="w-5 h-5 text-primary-600 mx-auto mb-2" />
                         <div className="text-xs text-slate-500 font-medium mb-1">Projected Savings</div>
                         <div className="text-lg font-bold text-slate-900">$2.48k</div>
                      </div>
                   </div>
                </motion.div>
             </div>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Trusted by Leaders</h2>
            <p className="text-slate-600">Scaling logistics for the world's most demanding enterprises.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
             {[
               { quote: "\"LogiRoute's API integration was seamless. We saw a 16% reduction in last-mile costs within the first quarter of deployment. Their support is world-class.\"", author: "Marcus Chen", role: "CTO, Global Transports" },
               { quote: "\"The predictive analytics changed how we manage driver shifts. We've eliminated 90% of our idle-time waste. Truly a mathematical edge for our business.\"", author: "Sarah Jenkins", role: "VP Ops, SwiftLog" },
               { quote: "\"Handling 10,000 stops a day used to be a nightmare. Now, it's automated. The route density we achieve with LogiRoute is unmatched by any competitor.\"", author: "David Miller", role: "Director, Alpine Deliveries" }
             ].map((t, i) => (
               <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                 <p className="text-slate-600 italic text-sm mb-6 leading-relaxed">{t.quote}</p>
                 <div className="flex items-center">
                   <div className="w-10 h-10 bg-slate-200 rounded-full mr-3 flex items-center justify-center overflow-hidden">
                      <User className="w-5 h-5 text-slate-400" />
                   </div>
                   <div>
                     <div className="font-bold text-xs text-slate-900">{t.author}</div>
                     <div className="text-[10px] text-slate-500 uppercase">{t.role}</div>
                   </div>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-800 rounded-2xl p-12 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Optimize Your Fleet?</h2>
            <p className="text-slate-300 mb-8 text-sm max-w-xl mx-auto">
              Join 12,000+ companies streamlining their logistics with LogiRoute. Get your first 30 days of optimization on us.
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
              <Link
                to="/auth/register"
                className="bg-primary-500 text-white px-6 py-2.5 rounded-md font-medium text-sm hover:bg-primary-600 transition-colors shadow-md"
              >
                Get Started for free
              </Link>
              <a
                href="#consult"
                className="bg-transparent border border-slate-600 text-white px-6 py-2.5 rounded-md font-medium text-sm hover:bg-slate-700 transition-colors"
              >
                Schedule a Consult
              </a>
            </div>
            <p className="text-xs text-slate-500 mt-6">No credit card required. Enterprise plans available.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-50 py-12 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <span className="text-lg font-bold text-primary-700 mb-4 block">
              LogiRoute
            </span>
            <p className="text-xs text-slate-500">Mathematics-driven route optimization for the modern global economy.</p>
          </div>
          <div>
            <h4 className="text-slate-900 font-bold text-xs tracking-wider uppercase mb-4">Platform</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><a href="#" className="hover:text-primary-700 transition-colors">Algorithms</a></li>
              <li><a href="#" className="hover:text-primary-700 transition-colors">Integrations</a></li>
              <li><a href="#" className="hover:text-primary-700 transition-colors">Security</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-slate-900 font-bold text-xs tracking-wider uppercase mb-4">Company</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><a href="#" className="hover:text-primary-700 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-primary-700 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-primary-700 transition-colors">Blog</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-slate-900 font-bold text-xs tracking-wider uppercase mb-4">Support</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><a href="#" className="hover:text-primary-700 transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-primary-700 transition-colors">Status</a></li>
              <li><a href="#" className="hover:text-primary-700 transition-colors">Help Center</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500">
          <div className="mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} LogiRoute Optimization. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-slate-900">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900">Terms of Service</a>
            <a href="#" className="hover:text-slate-900">Cookie Settings</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
