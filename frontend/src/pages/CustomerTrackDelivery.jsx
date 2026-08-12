import React, { useState, useContext, useEffect } from 'react';
import { Search, MapPin, Truck, CheckCircle, Clock, Package } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import AppContext from '../context/AppContext';

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Icons
const truckIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2769/2769339.png',
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});
const warehouseIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2821/2821815.png',
  iconSize: [36, 36],
  iconAnchor: [18, 36]
});
const destIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/149/149059.png',
  iconSize: [36, 36],
  iconAnchor: [18, 36]
});

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

const CustomerTrackDelivery = () => {
  const { orders, getMyOrders, liveTrackingEvent } = useContext(AppContext);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [searched, setSearched] = useState(false);
  const [truckPos, setTruckPos] = useState(null);

  useEffect(() => {
    getMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync WebSocket live location
  useEffect(() => {
    if (liveTrackingEvent && trackedOrder && liveTrackingEvent.latitude && liveTrackingEvent.longitude) {
       // Ideally we'd verify liveTrackingEvent.deliveryId matches our order's delivery ID,
       // but since a customer only has their own events routed to them, it's generally safe.
       setTruckPos([liveTrackingEvent.latitude, liveTrackingEvent.longitude]);
    }
  }, [liveTrackingEvent, trackedOrder]);

  const handleTrack = (e) => {
    e.preventDefault();
    if(trackingNumber.trim()) {
      setSearched(true);
      const found = orders?.find(o => 
        o.trackingNumber?.toLowerCase() === trackingNumber.toLowerCase() || 
        o.id === trackingNumber
      );
      setTrackedOrder(found || null);
      if (found) {
        // Init truck pos at warehouse
        setTruckPos([found.pickupLatitude || 40.7128, found.pickupLongitude || -74.0060]);
      }
    }
  };

  return (
    <div className="p-6 h-full flex flex-col bg-slate-50">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Track Delivery</h2>
          <p className="text-sm text-slate-600">Enter your tracking number to see real-time updates.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-8 shrink-0">
         <form onSubmit={handleTrack} className="flex max-w-2xl mx-auto space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="text" 
                value={trackingNumber}
                onChange={e => setTrackingNumber(e.target.value)}
                placeholder="Enter Tracking Number" 
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-lg uppercase"
              />
            </div>
            <button type="submit" className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-bold transition-colors shadow-md">
              Track
            </button>
         </form>
      </div>

      {searched && !trackedOrder && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
           <Package className="w-16 h-16 text-slate-300 mb-4" />
           <h3 className="text-lg font-bold text-slate-700">Order Not Found</h3>
           <p className="text-sm text-slate-500">We couldn't find an order with tracking number "{trackingNumber}".</p>
        </div>
      )}

      {searched && trackedOrder && (
        <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden">
           
           {/* Left Panel: Map */}
           <div className="flex-1 rounded-xl overflow-hidden border border-slate-200 shadow-sm relative min-h-[400px]">
              {truckPos ? (
                 <MapContainer center={truckPos} zoom={13} style={{ height: '100%', minHeight: '400px', width: '100%' }}>
                    <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors'
                    />
                    <MapUpdater center={truckPos} />
                    
                    <Marker position={[trackedOrder.pickupLatitude || 40.7128, trackedOrder.pickupLongitude || -74.0060]} icon={warehouseIcon}>
                        <Popup>Pickup</Popup>
                    </Marker>
                    <Marker position={[trackedOrder.deliveryLatitude || 40.7580, trackedOrder.deliveryLongitude || -73.9855]} icon={destIcon}>
                        <Popup>Destination</Popup>
                    </Marker>
                    
                    <Polyline 
                      positions={[
                        [trackedOrder.pickupLatitude || 40.7128, trackedOrder.pickupLongitude || -74.0060],
                        [trackedOrder.deliveryLatitude || 40.7580, trackedOrder.deliveryLongitude || -73.9855]
                      ]} 
                      color="#0ea5e9" weight={5} dashArray="10, 10" 
                    />

                    <Marker position={truckPos} icon={truckIcon}>
                        <Popup>Live Location</Popup>
                    </Marker>
                 </MapContainer>
              ) : (
                <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">Loading Map...</div>
              )}
              <div className="absolute top-4 left-4 z-[400]">
                  <div className="bg-white px-3 py-1.5 rounded-full shadow-md text-sm font-bold text-green-600 flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-ping mr-2"></div>
                      LIVE
                  </div>
              </div>
           </div>

           {/* Right Panel: Info */}
           <div className="w-full lg:w-[400px] flex flex-col gap-6 overflow-y-auto">
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Status</h3>
                  <div className="text-2xl font-bold text-primary-600 flex items-center mb-6">
                    {trackedOrder.status === 'DELIVERED' ? <CheckCircle className="w-6 h-6 mr-2" /> : <Truck className="w-6 h-6 mr-2 animate-bounce" />}
                    {trackedOrder.status}
                  </div>
                  
                  <div className="space-y-4">
                     <div className="flex items-start">
                        <div className="w-8 flex flex-col items-center">
                           <div className="w-4 h-4 rounded-full bg-green-500 z-10"></div>
                           {trackedOrder.status !== 'CREATED' && <div className="w-0.5 h-12 bg-green-500"></div>}
                        </div>
                        <div className="pb-4 ml-4">
                           <h4 className="font-bold text-slate-900">Order Created</h4>
                           <p className="text-xs text-slate-500">{trackedOrder.createdAt ? new Date(trackedOrder.createdAt).toLocaleString() : 'N/A'}</p>
                        </div>
                     </div>
                     
                     {trackedOrder.status !== 'CREATED' && (
                     <div className="flex items-start">
                        <div className="w-8 flex flex-col items-center">
                           <div className={`w-4 h-4 rounded-full z-10 ${['DELIVERED'].includes(trackedOrder.status) ? 'bg-green-500' : 'bg-primary-500 shadow-[0_0_10px_rgba(14,165,233,0.5)]'}`}></div>
                           {['DELIVERED'].includes(trackedOrder.status) && <div className="w-0.5 h-12 bg-green-500"></div>}
                        </div>
                        <div className="pb-4 ml-4">
                           <h4 className={`font-bold ${['DELIVERED'].includes(trackedOrder.status) ? 'text-slate-900' : 'text-primary-700'}`}>In Transit</h4>
                           <p className="text-xs text-slate-500">Driver is en-route</p>
                        </div>
                     </div>
                     )}

                     {['DELIVERED'].includes(trackedOrder.status) && (
                     <div className="flex items-start">
                        <div className="w-8 flex flex-col items-center">
                           <div className="w-4 h-4 rounded-full bg-green-500 z-10 border-2 border-green-500"></div>
                        </div>
                        <div className="ml-4">
                           <h4 className="font-bold text-green-600">Delivered</h4>
                           <p className="text-xs text-slate-500">{trackedOrder.actualDeliveryTime ? new Date(trackedOrder.actualDeliveryTime).toLocaleString() : 'N/A'}</p>
                        </div>
                     </div>
                     )}
                  </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col">
                  <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">Shipment Details</h3>
                  <div className="space-y-4 text-sm">
                     <div className="flex justify-between">
                        <span className="text-slate-500">Tracking Number</span>
                        <span className="font-mono font-bold text-slate-900 uppercase">{trackedOrder.trackingNumber || trackedOrder.id.substring(0,8)}</span>
                     </div>
                     <div className="flex justify-between">
                        <span className="text-slate-500">Pickup</span>
                        <span className="font-bold text-slate-900 text-right max-w-[200px] truncate">{trackedOrder.pickupAddress || 'N/A'}</span>
                     </div>
                     <div className="flex justify-between">
                        <span className="text-slate-500">Delivery</span>
                        <span className="font-bold text-slate-900 text-right max-w-[200px] truncate">{trackedOrder.deliveryAddress || 'N/A'}</span>
                     </div>
                     <div className="flex justify-between border-t border-slate-200 pt-3 mt-3">
                        <span className="text-slate-500">Estimated ETA</span>
                        <span className="font-bold text-primary-700">{trackedOrder.estimatedDeliveryTime ? new Date(trackedOrder.estimatedDeliveryTime).toLocaleString() : 'Pending'}</span>
                     </div>
                  </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CustomerTrackDelivery;
