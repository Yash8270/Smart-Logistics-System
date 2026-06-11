import React, { useContext, useEffect, useMemo } from 'react';
import { Bell, CheckCircle, Info, AlertCircle, Truck, Package } from 'lucide-react';
import AppContext from '../context/AppContext';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';

const CustomerNotifications = () => {
  const { orders, getMyOrders, dataLoading } = useContext(AppContext);

  useEffect(() => {
    getMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const notifications = useMemo(() => {
    if (!orders) return [];
    
    // Sort orders by updated/created date descending
    const sortedOrders = [...orders].sort((a, b) => 
      new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
    );

    return sortedOrders.map(order => {
      let type = 'info';
      let title = 'Order Update';
      let message = `Order ${order.trackingNumber || order.id.substring(0,8)} has been updated.`;
      
      switch(order.status) {
        case 'CREATED':
          type = 'info';
          title = 'Order Created';
          message = `Your order ${order.trackingNumber || order.id.substring(0,8)} has been successfully created.`;
          break;
        case 'ASSIGNED':
          type = 'info';
          title = 'Driver Assigned';
          message = `A driver has been assigned to your order ${order.trackingNumber || order.id.substring(0,8)}.`;
          break;
        case 'PICKED_UP':
          type = 'info';
          title = 'Package Picked Up';
          message = `Your package for order ${order.trackingNumber || order.id.substring(0,8)} has been picked up.`;
          break;
        case 'IN_TRANSIT':
          type = 'info';
          title = 'In Transit';
          message = `Your order ${order.trackingNumber || order.id.substring(0,8)} is currently in transit.`;
          break;
        case 'DELIVERED':
          type = 'success';
          title = 'Delivery Completed';
          message = `Your order ${order.trackingNumber || order.id.substring(0,8)} was delivered successfully.`;
          break;
        case 'DELAYED':
          type = 'warning';
          title = 'Order Delayed';
          message = `There is a delay with your order ${order.trackingNumber || order.id.substring(0,8)}.`;
          break;
        case 'CANCELLED':
          type = 'warning';
          title = 'Order Cancelled';
          message = `Your order ${order.trackingNumber || order.id.substring(0,8)} has been cancelled.`;
          break;
        default:
          break;
      }

      return {
        id: order.id,
        type,
        title,
        message,
        time: order.updatedAt ? new Date(order.updatedAt).toLocaleString() : new Date(order.createdAt).toLocaleString(),
        read: order.status === 'DELIVERED' || order.status === 'CANCELLED' // Just a heuristic for "read"
      };
    });
  }, [orders]);

  const getIcon = (type) => {
    switch(type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning': return <AlertCircle className="w-5 h-5 text-orange-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  if (dataLoading && (!orders || orders.length === 0)) {
    return <LoadingState message="Loading your notifications..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Notifications</h2>
          <p className="text-sm text-slate-600">Stay updated on your shipments and account activity.</p>
        </div>
        <button className="text-sm font-semibold text-primary-600 hover:text-primary-800">Mark all as read</button>
      </div>

      <div className="flex-1 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-sm">
        {notifications.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {notifications.map(notification => (
              <div key={notification.id} className={`p-4 flex items-start hover:bg-slate-50 transition-colors cursor-pointer ${!notification.read ? 'bg-blue-50/30' : ''}`}>
                <div className="mt-1 mr-4">{getIcon(notification.type)}</div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                     <h4 className={`text-sm font-bold ${!notification.read ? 'text-slate-900' : 'text-slate-700'}`}>{notification.title}</h4>
                     <span className="text-xs text-slate-400">{notification.time}</span>
                  </div>
                  <p className="text-sm text-slate-600">{notification.message}</p>
                </div>
                {!notification.read && <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 ml-4"></div>}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState 
            icon={Bell} 
            title="All caught up!" 
            description="You don't have any new notifications at the moment." 
          />
        )}
      </div>
    </div>
  );
};

export default CustomerNotifications;
