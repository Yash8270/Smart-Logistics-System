import React, { useContext, useEffect, useState, useRef } from 'react';
import { Navigation, MapPin, Phone, CheckCircle, AlertTriangle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import AppContext from '../context/AppContext';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Icons
const truckIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2769/2769339.png', // A free truck icon
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});

const warehouseIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2821/2821815.png', // A free warehouse icon
  iconSize: [36, 36],
  iconAnchor: [18, 36]
});

const destIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/149/149059.png', // A free pin icon
  iconSize: [36, 36],
  iconAnchor: [18, 36]
});

// Auto-center map component
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

const DriverCurrentDelivery = () => {
  const { deliveries, getMyDeliveries, completeDelivery, failDelivery, dataLoading, updateDeliveryLocation } = useContext(AppContext);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  
  // Track location state for simulator
  const simProgressRef = useRef(0);
  const simIntervalRef = useRef(null);

  useEffect(() => {
    getMyDeliveries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeDelivery = deliveries?.find(d => d.status === 'STARTED');

  // GPS Simulator Effect
  useEffect(() => {
    if (!activeDelivery) return;

    const startLat = activeDelivery.warehouse?.latitude || 40.7128;
    const startLng = activeDelivery.warehouse?.longitude || -74.0060;
    
    const endLat = activeDelivery.order?.deliveryLatitude || 40.7580;
    const endLng = activeDelivery.order?.deliveryLongitude || -73.9855;

    // Initialize to warehouse if not set
    if (!currentLocation) {
        setCurrentLocation([startLat, startLng]);
    }

    // Start simulating movement every 3 seconds
    if (!simIntervalRef.current) {
        simIntervalRef.current = setInterval(async () => {
            simProgressRef.current += 0.05; // move 5% each tick
            if (simProgressRef.current > 1) {
                simProgressRef.current = 1;
                clearInterval(simIntervalRef.current);
            }

            const currentLat = startLat + (endLat - startLat) * simProgressRef.current;
            const currentLng = startLng + (endLng - startLng) * simProgressRef.current;
            
            setCurrentLocation([currentLat, currentLng]);

            // Push to backend
            await updateDeliveryLocation(activeDelivery.id, currentLat, currentLng);

        }, 3000);
    }

    return () => {
        if (simIntervalRef.current) {
            clearInterval(simIntervalRef.current);
            simIntervalRef.current = null;
        }
    };
  }, [activeDelivery]);

  if (dataLoading && !deliveries) return <LoadingState message="Checking active routes..." />;

  if (!activeDelivery) {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center">
        <EmptyState 
          icon={Navigation}
          title="No Active Navigation" 
          description="You don't have any deliveries currently in transit. Please start a delivery from your Assigned Deliveries list."
        />
      </div>
    );
  }

  const startLat = activeDelivery.warehouse?.latitude || 40.7128;
  const startLng = activeDelivery.warehouse?.longitude || -74.0060;
  const endLat = activeDelivery.order?.deliveryLatitude || 40.7580;
  const endLng = activeDelivery.order?.deliveryLongitude || -73.9855;

  const mapCenter = currentLocation || [startLat, startLng];
  const polylinePositions = [
      [startLat, startLng],
      [endLat, endLng]
  ];

  return (
    <div className="flex-1 w-full flex flex-col h-full overflow-hidden bg-slate-50 relative">
      {/* Live Map Area */}
      <div className="absolute inset-0 z-0 pb-48">
         <MapContainer center={mapCenter} zoom={13} style={{ height: '100vh', width: '100%' }}>
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            <MapUpdater center={mapCenter} />
            
            {/* Warehouse Marker */}
            <Marker position={[startLat, startLng]} icon={warehouseIcon}>
                <Popup>Pickup: {activeDelivery.warehouse?.name}</Popup>
            </Marker>

            {/* Destination Marker */}
            <Marker position={[endLat, endLng]} icon={destIcon}>
                <Popup>Dropoff: {activeDelivery.order?.deliveryAddress}</Popup>
            </Marker>

            {/* Route Line */}
            <Polyline positions={polylinePositions} color="#0ea5e9" weight={5} dashArray="10, 10" />

            {/* Moving Truck Marker */}
            {currentLocation && (
                <Marker position={currentLocation} icon={truckIcon}>
                    <Popup>Your Current Location</Popup>
                </Marker>
            )}
         </MapContainer>
      </div>

      {/* Top Bar HUD */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-10 pointer-events-none">
         <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl p-4 shadow-lg flex items-center space-x-4 pointer-events-auto">
            <div className="bg-primary-100 p-3 rounded-full text-primary-600">
               <MapPin className="w-6 h-6" />
            </div>
            <div>
               <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Next Stop</p>
               <h3 className="text-lg font-black text-slate-900 leading-tight">{activeDelivery.order?.deliveryAddress || 'Customer Address'}</h3>
               <p className="text-sm font-semibold text-primary-600 mt-1">Active <span className="text-slate-400 font-normal">(ETA depends on traffic)</span></p>
            </div>
         </div>

         <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-xl px-6 py-3 shadow-lg pointer-events-auto flex items-center">
             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse mr-3"></div>
             <span className="text-white font-bold tracking-widest text-sm uppercase">LIVE GPS</span>
         </div>
      </div>

      {/* Bottom Control Sheet */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] rounded-t-3xl z-20">
         <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto my-3"></div>
         <div className="px-6 pb-8 pt-2">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
               <div>
                 <h2 className="text-xl font-bold text-slate-900">Delivery #{activeDelivery.trackingNumber || activeDelivery.id.substring(0,8)}</h2>
                 <p className="text-sm text-slate-500">Standard Delivery • {activeDelivery.totalWeight || '0'} kg</p>
               </div>
               <div className="flex space-x-2">
                  <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
                     <Phone className="w-5 h-5" />
                  </button>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <button 
                 onClick={async () => {
                   const reason = window.prompt("Please provide a reason for reporting an issue (e.g. Vehicle Breakdown, Customer Unavailable):");
                   if (reason) {
                     setIsProcessing(true);
                     try {
                       await failDelivery(activeDelivery.id, reason);
                       await getMyDeliveries();
                     } catch (err) {
                       alert("Failed to report issue.");
                     } finally {
                       setIsProcessing(false);
                     }
                   }
                 }}
                 disabled={isProcessing}
                 className="py-4 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-xl font-bold transition-colors flex flex-col items-center justify-center space-y-1 disabled:opacity-50"
               >
                 <AlertTriangle className="w-6 h-6" />
                 <span>Report Issue</span>
               </button>
               <button 
                 onClick={async () => {
                   if (window.confirm("Confirm delivery completion?")) {
                     setIsProcessing(true);
                     try {
                       await completeDelivery(activeDelivery.id);
                       await getMyDeliveries();
                     } catch (err) {
                       alert("Failed to complete delivery.");
                     } finally {
                       setIsProcessing(false);
                     }
                   }
                 }}
                 disabled={isProcessing}
                 className="py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-primary-600/30 flex flex-col items-center justify-center space-y-1 disabled:opacity-50"
               >
                 <CheckCircle className="w-6 h-6" />
                 <span>Complete Delivery</span>
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default DriverCurrentDelivery;
