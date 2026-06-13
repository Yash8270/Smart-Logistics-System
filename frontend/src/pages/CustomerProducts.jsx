import React, { useContext, useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Package, Plus, X, ShoppingCart, Filter, Info, MapPin } from 'lucide-react';
import AppContext from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const CustomerProducts = () => {
  const { customerCatalog, fetchCustomerCatalog, addToCart, customerCart } = useContext(AppContext);
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantityToAdd, setQuantityToAdd] = useState(1);

  useEffect(() => {
    fetchCustomerCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddToCart = (product) => {
    // Validate quantity doesn't exceed available
    if (quantityToAdd > product.availableQuantity) {
      alert(`Cannot add more than available stock (${product.availableQuantity})`);
      return;
    }
    addToCart(product, quantityToAdd);
    setSelectedProduct(null);
    setQuantityToAdd(1);
    navigate('/customer/create-order');
  };

  const filteredAndSortedCatalog = customerCatalog
    ?.filter(p => {
      const term = searchTerm.toLowerCase();
      return p.name.toLowerCase().includes(term) ||
             p.sku.toLowerCase().includes(term) ||
             p.category.toLowerCase().includes(term);
    })
    .sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'availability') return b.availableQuantity - a.availableQuantity;
      return a.name.localeCompare(b.name);
    });

  const getStockBadge = (quantity) => {
    if (quantity === 0) return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">OUT OF STOCK</span>;
    if (quantity <= 10) return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full">LOW STOCK</span>;
    return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">IN STOCK</span>;
  };

  return (
    <div className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Product Catalog</h2>
          <p className="text-sm text-slate-600">Browse available products and inventory.</p>
        </div>
        <button 
          onClick={() => navigate('/customer/create-order')}
          className="flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md text-sm font-semibold transition-colors"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Cart ({customerCart.reduce((sum, item) => sum + item.quantity, 0)})
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4 mb-6 shrink-0">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by Name, SKU, or Category..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div className="flex items-center space-x-2 border-l border-slate-200 pl-4">
          <Filter className="w-4 h-4 text-slate-400" />
          <select 
            value={sortBy} 
            onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          >
            <option value="name">Sort by Name</option>
            <option value="price">Sort by Price</option>
            <option value="availability">Sort by Availability</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredAndSortedCatalog?.map(product => (
          <div key={product.productId} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
            <div className="p-4 flex-1">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{product.category}</span>
                {getStockBadge(product.availableQuantity)}
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-1">{product.name}</h3>
              <p className="text-sm text-slate-500 mb-4">{product.brand} • SKU: {product.sku}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Price</span>
                  <span className="font-bold text-slate-900">${product.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Available</span>
                  <span className="font-semibold text-slate-700">{product.availableQuantity} units</span>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex space-x-2">
              <button 
                onClick={() => setSelectedProduct(product)}
                className="flex-1 px-3 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-semibold rounded-md hover:bg-slate-50 transition-colors"
              >
                Details
              </button>
              <button 
                onClick={() => {
                  setSelectedProduct(product);
                  setQuantityToAdd(1);
                }}
                className="flex-1 px-3 py-2 bg-primary-600 text-white text-sm font-semibold rounded-md hover:bg-primary-700 transition-colors flex justify-center items-center"
              >
                <Plus className="w-4 h-4 mr-1" /> Add
              </button>
            </div>
          </div>
        ))}

        {filteredAndSortedCatalog?.length === 0 && (
          <div className="col-span-full py-12 text-center bg-white rounded-xl border border-slate-200">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No products found matching your search.</p>
          </div>
        )}
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{selectedProduct.name}</h3>
                <p className="text-sm text-slate-500">{selectedProduct.brand} • {selectedProduct.category}</p>
              </div>
              <button onClick={() => setSelectedProduct(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center"><Info className="w-4 h-4 mr-2 text-slate-400"/> Description</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedProduct.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="block text-xs font-semibold text-slate-500 mb-1">Price</span>
                  <span className="text-lg font-bold text-slate-900">${selectedProduct.price.toFixed(2)}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="block text-xs font-semibold text-slate-500 mb-1">Weight</span>
                  <span className="text-lg font-bold text-slate-900">{selectedProduct.weight} kg</span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center"><MapPin className="w-4 h-4 mr-2 text-slate-400"/> Availability</h4>
                <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg border border-green-100">
                  <span className="text-sm font-semibold text-green-800">{selectedProduct.availableQuantity} Units Available</span>
                  <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded-full">Across {selectedProduct.warehouseCount} Warehouses</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Quantity to Order</label>
                <input 
                  type="number" 
                  min="1" 
                  max={selectedProduct.availableQuantity}
                  value={quantityToAdd}
                  onChange={e => setQuantityToAdd(Number(e.target.value.replace(/^0+(?=\d)/, '')))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <button 
                onClick={() => handleAddToCart(selectedProduct)}
                disabled={quantityToAdd < 1 || quantityToAdd > selectedProduct.availableQuantity}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-md font-bold transition-colors flex justify-center items-center"
              >
                <ShoppingCart className="w-5 h-5 mr-2" /> Add to Order - ${(selectedProduct.price * quantityToAdd).toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerProducts;
