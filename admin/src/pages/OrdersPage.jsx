import React, { useEffect, useState } from "react";
import { Package, Loader } from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Real Orders
  const fetchOrders = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/orders");
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // 2. Handle Status Change with Instant UI Update
  const handleStatusChange = async (id, newStatus) => {
      // Optimistic UI Update: Change it visually first
      const updatedOrders = orders.map(order => 
          order._id === id ? { ...order, status: newStatus } : order
      );
      setOrders(updatedOrders);

      try {
          const response = await fetch(`http://localhost:5001/api/orders/${id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: newStatus })
          });
          
          if (!response.ok) {
              // Revert if failed
              alert("Failed to update status on server");
              fetchOrders(); 
          }
      } catch (error) {
          console.error(error);
          fetchOrders(); // Revert on error
      }
  };

  // Helper for status colors
  const getStatusColor = (status) => {
      switch(status) {
          case 'Pending': return 'bg-yellow-100 text-yellow-700';
          case 'Shipped': return 'bg-blue-100 text-blue-700';
          case 'Delivered': return 'bg-green-100 text-green-700';
          case 'Cancelled': return 'bg-red-100 text-red-700';
          default: return 'bg-gray-100 text-gray-700';
      }
  };

  if (loading) return <div className="p-10 flex justify-center"><Loader className="animate-spin text-indigo-600"/></div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Order Management</h1>
        <div className="text-sm text-gray-500">Total Orders: {orders.length}</div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
              <th className="p-4 font-medium border-b">Order ID</th>
              <th className="p-4 font-medium border-b">Customer</th>
              <th className="p-4 font-medium border-b">Items</th>
              <th className="p-4 font-medium border-b">Amount</th>
              <th className="p-4 font-medium border-b">Status</th>
              <th className="p-4 font-medium border-b">Date</th>
            </tr>
          </thead>
          <tbody className="text-gray-700 text-sm">
            {orders.length === 0 ? (
                <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500">No orders received yet.</td>
                </tr>
            ) : (
                orders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50 transition border-b last:border-b-0">
                    <td className="p-4 font-mono text-xs text-indigo-600">{order._id.substring(0, 8)}...</td>
                    <td className="p-4">
                        <div className="font-bold text-gray-900">{order.customerName}</div>
                        <div className="text-xs text-gray-500">{order.phone}</div>
                        <div className="text-xs text-gray-400">{order.address}</div>
                    </td>
                    <td className="p-4">
                        {order.items.map((item, idx) => (
                            <div key={idx} className="text-xs text-gray-600 flex items-center gap-1">
                                <Package size={12}/> {item.quantity}x {item.name}
                            </div>
                        ))}
                    </td>
                    <td className="p-4 font-bold text-gray-900">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="p-4">
                        <select 
                            value={order.status} 
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border-none outline-none cursor-pointer ${getStatusColor(order.status)}`}
                        >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </td>
                    <td className="p-4 text-gray-500 text-xs">
                        {new Date(order.date).toLocaleDateString()}
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}