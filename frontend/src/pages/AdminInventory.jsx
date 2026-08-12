import React, { useContext, useEffect, useState } from 'react';
import { ClipboardList, Search, Plus, Edit2, Trash2, X } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import DashboardCard from '../components/DashboardCard';
import toast from 'react-hot-toast';

const AdminInventory = () => {
  const { 
    inventory, getInventory, addInventory, updateInventory, deleteInventory,
    warehouses, getWarehouses,
    products, getProducts,
    dataLoading 
  } = useContext(AppContext);
  
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInventory, setEditingInventory] = useState(null);
  
  const [formData, setFormData] = useState({
    warehouseId: '', productId: '', quantity: 0, reservedQuantity: 0, reorderLevel: 10, minimumStockLevel: 5, maximumStockLevel: 100
  });

  useEffect(() => {
    getInventory();
    getWarehouses();
    getProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredInventory = inventory?.filter(i => 
    i.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.warehouse?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleOpenModal = (inv = null) => {
    if (inv) {
      setEditingInventory(inv);
      setFormData({
        warehouseId: inv.warehouse?.id || '',
        productId: inv.product?.id || '',
        quantity: inv.quantity || 0,
        reservedQuantity: inv.reservedQuantity || 0,
        reorderLevel: inv.reorderLevel || 10,
        minimumStockLevel: inv.minimumStockLevel || 5,
        maximumStockLevel: inv.maximumStockLevel || 100
      });
    } else {
      setEditingInventory(null);
      setFormData({
        warehouseId: warehouses?.[0]?.id || '', 
        productId: products?.[0]?.id || '', 
        quantity: 0,
        reservedQuantity: 0,
        reorderLevel: 10,
        minimumStockLevel: 5,
        maximumStockLevel: 100
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingInventory(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.warehouseId) {
      toast.error('Warehouse is required');
      return;
    }
    if (!formData.productId) {
      toast.error('Product is required');
      return;
    }
    if (formData.quantity < 0) {
      toast.error('Quantity must be greater than or equal to 0');
      return;
    }

    try {
      if (editingInventory) {
        await updateInventory(editingInventory.id, formData);
        toast.success('Inventory updated successfully');
      } else {
        await addInventory(formData);
        toast.success('Inventory added successfully');
      }
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save inventory';
      toast.error(msg);
      console.error(msg, err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this inventory record?')) {
      try {
        await deleteInventory(id);
        toast.success('Inventory record deleted successfully');
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to delete inventory';
        toast.error(msg);
        console.error(msg, err);
      }
    }
  };

  const columns = [
    { header: 'Product', render: (row) => <span className="font-semibold text-slate-900">{row.product?.name || 'Unknown'}</span> },
    { header: 'SKU', render: (row) => row.product?.sku || 'N/A' },
    { header: 'Warehouse', render: (row) => row.warehouse?.name || 'N/A' },
    { header: 'Quantity', render: (row) => <span className="font-bold">{row.quantity}</span> },
    { header: 'Status', render: (row) => <StatusBadge status={row.quantity <= row.reorderLevel ? 'LOW_STOCK' : 'AVAILABLE'} /> },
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

  if (dataLoading && (!inventory || inventory.length === 0)) {
    return <LoadingState message="Loading inventory..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col relative">
      <div className="grid grid-cols-3 gap-6 mb-8 shrink-0">
        <DashboardCard 
          title="Total Inventory Records" 
          value={inventory?.length || 0} 
          icon={ClipboardList} 
          color="primary" 
        />
        <DashboardCard 
          title="Total Units in Stock" 
          value={inventory?.reduce((acc, curr) => acc + (curr.quantity || 0), 0) || 0} 
          icon={ClipboardList} 
          color="green" 
        />
        <DashboardCard 
          title="Low Stock Alerts" 
          value={inventory?.filter(i => i.quantity <= i.reorderLevel).length || 0} 
          icon={ClipboardList} 
          color="red" 
        />
      </div>
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Inventory Management</h2>
          <p className="text-sm text-slate-600">Track stock levels across all warehouses.</p>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={() => { getInventory(); getWarehouses(); getProducts(); }}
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
              placeholder="Search products or warehouses..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-80 shadow-sm"
            />
          </div>
          <button onClick={() => handleOpenModal()} className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-semibold text-sm shadow-sm transition-colors">
            <Plus className="w-4 h-4 mr-2" />
            Add Stock
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredInventory.length > 0 ? (
          <DataTable columns={columns} data={filteredInventory} keyField="id" />
        ) : (
          <EmptyState 
            icon={ClipboardList}
            title="No inventory records found" 
            description={searchTerm ? "Try adjusting your search query." : "There are no inventory records in the system."}
          />
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-bold text-slate-900">{editingInventory ? 'Update Quantity' : 'Add New Stock'}</h3>
              <button type="button" onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="overflow-y-auto p-6 flex-1">
              <div className="space-y-4">
                
                {!editingInventory && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Warehouse</label>
                      <select 
                        required
                        value={formData.warehouseId} 
                        onChange={e => setFormData({...formData, warehouseId: e.target.value})} 
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="">Select Warehouse</option>
                        {warehouses?.map(w => (
                          <option key={w.id} value={w.id}>{w.name} ({w.city})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Product</label>
                      <select 
                        required
                        value={formData.productId} 
                        onChange={e => setFormData({...formData, productId: e.target.value})} 
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="">Select Product</option>
                        {products?.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {editingInventory && (
                  <div className="bg-slate-50 p-4 rounded-lg mb-4">
                    <p className="text-sm font-bold text-slate-700">{editingInventory.product?.name}</p>
                    <p className="text-xs text-slate-500">SKU: {editingInventory.product?.sku}</p>
                    <p className="text-xs text-slate-500 mt-1">Warehouse: {editingInventory.warehouse?.name}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Quantity</label>
                  <input 
                    required 
                    type="number" 
                    min="0" 
                    value={formData.quantity} 
                    onChange={e => setFormData({...formData, quantity: e.target.value.replace(/^0+(?=\d)/, '')})} 
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Reserved Quantity</label>
                  <input 
                    required 
                    type="number" 
                    min="0" 
                    value={formData.reservedQuantity} 
                    onChange={e => setFormData({...formData, reservedQuantity: e.target.value.replace(/^0+(?=\d)/, '')})} 
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Reorder Level</label>
                  <input 
                    required 
                    type="number" 
                    min="0" 
                    value={formData.reorderLevel} 
                    onChange={e => setFormData({...formData, reorderLevel: e.target.value.replace(/^0+(?=\d)/, '')})} 
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Minimum Stock Level</label>
                  <input 
                    required 
                    type="number" 
                    min="0" 
                    value={formData.minimumStockLevel} 
                    onChange={e => setFormData({...formData, minimumStockLevel: e.target.value.replace(/^0+(?=\d)/, '')})} 
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Maximum Stock Level</label>
                  <input 
                    required 
                    type="number" 
                    min="0" 
                    value={formData.maximumStockLevel} 
                    onChange={e => setFormData({...formData, maximumStockLevel: e.target.value.replace(/^0+(?=\d)/, '')})} 
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" 
                  />
                </div>
              </div>
              
              <div className="mt-8 flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md font-semibold text-sm transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-md font-semibold text-sm transition-colors shadow-sm">
                  {editingInventory ? 'Update Stock' : 'Add Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
