import React, { useContext, useEffect, useState } from 'react';
import { Package, Search, Plus, Edit2, Trash2, X } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import DashboardCard from '../components/DashboardCard';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const { products, getProducts, createProduct, updateProduct, deleteProduct, dataLoading } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '', sku: '', brand: '', category: '', price: 0, weight: 0, description: '', length: 0, width: 0, height: 0, fragile: false, active: true
  });

  useEffect(() => {
    getProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProducts = products?.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        brand: product.brand || '',
        category: product.category || '',
        price: product.price || 0,
        weight: product.weight || 0,
        description: product.description || '',
        length: product.length || 0,
        width: product.width || 0,
        height: product.height || 0,
        fragile: product.fragile || false,
        active: product.active !== false
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '', sku: '', brand: '', category: '', price: 0, weight: 0, description: '', length: 0, width: 0, height: 0, fragile: false, active: true
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Product name is required');
      return;
    }
    if (!formData.sku) {
      toast.error('SKU is required');
      return;
    }
    if (formData.price <= 0) {
      toast.error('Price must be greater than 0');
      return;
    }
    if (formData.weight <= 0) {
      toast.error('Weight must be greater than 0');
      return;
    }

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
        toast.success('Product updated successfully');
      } else {
        await createProduct(formData);
        toast.success('Product created successfully');
      }
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save product';
      toast.error(msg);
      console.error(msg, err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        toast.success('Product deleted successfully');
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to delete product';
        toast.error(msg);
        console.error(msg, err);
      }
    }
  };

  const columns = [
    { header: 'SKU', render: (row) => <span className="font-mono text-sm text-slate-500">{row.sku}</span> },
    { header: 'Product Name', render: (row) => <span className="font-semibold text-slate-900">{row.name}</span> },
    { header: 'Category', render: (row) => row.category || 'N/A' },
    { header: 'Price', render: (row) => `$${(row.price || 0).toFixed(2)}` },
    { header: 'Weight', render: (row) => `${row.weight || 0} kg` },
    { header: 'Actions', render: (row) => (
      <div className="flex space-x-2">
        <button onClick={() => handleOpenModal(row)} className="text-blue-600 hover:text-blue-800 p-1">
          <Edit2 className="w-4 h-4" />
        </button>
        <button onClick={() => handleDelete(row.id)} className="text-red-600 hover:text-red-800 p-1">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    )}
  ];

  if (dataLoading && (!products || products.length === 0)) {
    return <LoadingState message="Loading products..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col relative">
      <div className="grid grid-cols-3 gap-6 mb-8 shrink-0">
        <DashboardCard 
          title="Total Products" 
          value={products?.length || 0} 
          icon={Package} 
          color="primary" 
        />
        <DashboardCard 
          title="Avg Price" 
          value={`$${products?.length ? (products.reduce((acc, curr) => acc + (curr.price || 0), 0) / products.length).toFixed(2) : '0.00'}`} 
          icon={Package} 
          color="green" 
        />
      </div>

      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Products Catalog</h2>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={getProducts}
            className="flex items-center justify-center p-2 text-slate-500 hover:text-primary-600 hover:bg-primary-50 border border-slate-200 rounded-md transition-colors bg-white shadow-sm"
            title="Refresh Data"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search SKU or name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64 shadow-sm"
            />
          </div>
          <button onClick={() => handleOpenModal()} className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-semibold text-sm shadow-sm transition-colors">
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredProducts.length > 0 ? (
          <DataTable columns={columns} data={filteredProducts} keyField="id" />
        ) : (
          <EmptyState 
            icon={Package}
            title="No products found" 
            description={searchTerm ? "Try adjusting your search query." : "No products are currently registered in the catalog."}
          />
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-bold text-slate-900">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="overflow-y-auto p-6 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Name</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">SKU</label>
                  <input required type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Brand</label>
                  <input type="text" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                  <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Price ($)</label>
                  <input required type="number" step="0.01" min="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value.replace(/^0+(?=\d)/, '')})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Weight (kg)</label>
                  <input required type="number" step="0.01" min="0.01" value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value.replace(/^0+(?=\d)/, '')})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                  <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" rows="2"></textarea>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Length</label>
                  <input type="number" step="0.01" min="0" value={formData.length} onChange={e => setFormData({...formData, length: e.target.value.replace(/^0+(?=\d)/, '')})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Width</label>
                  <input type="number" step="0.01" min="0" value={formData.width} onChange={e => setFormData({...formData, width: e.target.value.replace(/^0+(?=\d)/, '')})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Height</label>
                  <input type="number" step="0.01" min="0" value={formData.height} onChange={e => setFormData({...formData, height: e.target.value.replace(/^0+(?=\d)/, '')})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div className="flex items-center mt-6">
                  <input type="checkbox" id="fragile" checked={formData.fragile} onChange={e => setFormData({...formData, fragile: e.target.checked})} className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                  <label htmlFor="fragile" className="ml-2 text-sm font-semibold text-slate-700">Is Fragile</label>
                </div>
                <div className="flex items-center mt-6">
                  <input type="checkbox" id="active" checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})} className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                  <label htmlFor="active" className="ml-2 text-sm font-semibold text-slate-700">Is Active</label>
                </div>
              </div>
              
              <div className="mt-8 flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md font-semibold text-sm transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-md font-semibold text-sm transition-colors shadow-sm">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
