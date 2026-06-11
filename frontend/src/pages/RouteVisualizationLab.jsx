import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, LayoutDashboard, Map, MonitorSmartphone, BarChart2, HelpCircle, CheckCircle } from 'lucide-react';

const RouteVisualizationLab = () => {
  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col items-center justify-center p-12 text-center h-full">
      <Map className="w-16 h-16 text-slate-300 mb-6" />
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Route Visualization Lab</h2>
      <p className="text-slate-500 mb-6 max-w-lg">The Route Visualization and simulation API is not currently implemented in the Spring Boot backend.</p>
      <span className="px-4 py-2 bg-slate-200 text-slate-600 rounded-md text-sm font-bold uppercase tracking-wide">Backend Endpoint Not Implemented</span>
    </div>
  );
};

export default RouteVisualizationLab;
