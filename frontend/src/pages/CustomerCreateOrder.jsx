import React, { useContext, useState } from 'react';
import { Package, MapPin, Send, Trash2, ShoppingCart, ArrowLeft } from 'lucide-react';
import AppContext from '../context/AppContext';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CustomerCreateOrder = () => {
  const { createOrder, customerCart, removeFromCart, updateCartQuantity, clearCart } = useContext(AppContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    pickupAddress: '',
    deliveryAddress: '',
    specialInstructions: ''
  });
  
  const [status, setStatus] = useState('');

  const totalAmount = customerCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalWeight = customerCart.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
  const totalProducts = customerCart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (customerCart.length === 0) {
      alert("Your cart is empty. Please add products from the catalog.");
      return;
    }

    setStatus('submitting');
    
    const payload = {
      customerId: user?.id,
      pickupAddress: formData.pickupAddress,
      pickupLatitude: 0.0,
      pickupLongitude: 0.0,
      deliveryAddress: formData.deliveryAddress,
      deliveryLatitude: 0.0,
      deliveryLongitude: 0.0,
      specialInstructions: formData.specialInstructions,
      items: customerCart.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    try {
      await createOrder(payload);
      setStatus('success');
      setFormData({ pickupAddress: '', deliveryAddress: '', specialInstructions: '' });
      clearCart();
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Checkout</h2>
          <p className="text-sm text-slate-600">Review your cart and finalize your delivery order.</p>
        </div>
        <button 
          onClick={() => navigate('/customer/products')}
          className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-md text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Catalog
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-2/3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <ShoppingCart className="w-5 h-5 mr-2 text-primary-600" /> Your Cart
            </h3>
            
            {customerCart.length === 0 ? (
              <div className="py-8 text-center bg-slate-50 rounded-lg border border-slate-100">
                <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500 font-medium">Your cart is currently empty.</p>
                <button onClick={() => navigate('/customer/products')} className="mt-4 text-primary-600 font-bold hover:underline">
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {customerCart.map((item) => (
                  <div key={item.productId} className="flex items-center space-x-4 p-4 border border-slate-100 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900">{item.name}</h4>
                      <p className="text-xs text-slate-500">SKU: {item.sku} • {item.weight} kg</p>
                    </div>
                    <div className="text-right pr-4 border-r border-slate-200">
                      <div className="text-sm font-bold text-slate-900">${item.price.toFixed(2)}</div>
                      <div className="text-xs text-slate-500">per unit</div>
                    </div>
                    <div className="w-24">
                      <input 
                        type="number" 
                        min="1"
                        max={item.availableQuantity}
                        value={item.quantity}
                        onChange={e => updateCartQuantity(item.productId, e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div className="w-24 text-right font-bold text-slate-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                    <button onClick={() => removeFromCart(item.productId)} className="text-red-400 hover:text-red-600 p-2">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-primary-600" /> Delivery Details
            </h3>
            
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-slate-700">Pickup Address <span className="text-slate-400 font-normal">(Optional)</span></label>
                  <input 
                    type="text" 
                    value={formData.pickupAddress}
                    onChange={e => setFormData({...formData, pickupAddress: e.target.value})}
                    placeholder="Leave blank to pickup directly from our warehouse..." 
                    className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-slate-700">Delivery Address</label>
                  <input 
                    required
                    type="text" 
                    value={formData.deliveryAddress}
                    onChange={e => setFormData({...formData, deliveryAddress: e.target.value})}
                    placeholder="Enter full delivery address" 
                    className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-slate-700">Special Instructions</label>
                  <textarea 
                    value={formData.specialInstructions}
                    onChange={e => setFormData({...formData, specialInstructions: e.target.value})}
                    placeholder="Any special handling instructions..." 
                    className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
                  />
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="lg:w-1/3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sticky top-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-4">Order Summary</h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Products</span>
                <span className="font-bold text-slate-900">{totalProducts} items</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Weight</span>
                <span className="font-bold text-slate-900">{totalWeight.toFixed(2)} kg</span>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-slate-900">Total Amount</span>
                <span className="text-2xl font-black text-primary-700">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {status === 'success' && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md text-sm font-semibold text-center">
                Order created successfully!
              </div>
            )}

            {status === 'error' && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm font-semibold text-center">
                Failed to create order. Please try again.
              </div>
            )}

            <button 
              type="submit" 
              form="checkout-form"
              disabled={status === 'submitting' || customerCart.length === 0}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-bold transition-colors flex items-center justify-center shadow-md disabled:opacity-50"
            >
              {status === 'submitting' ? 'Processing...' : (
                <><Send className="w-5 h-5 mr-2" /> Place Order</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerCreateOrder;
