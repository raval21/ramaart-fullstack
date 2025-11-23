import React, { useEffect, useState } from 'react';
import { TrendingUp, ShoppingCart, Users, DollarSign } from 'lucide-react';

export default function Dashboard() {
    const [stats, setStats] = useState({ revenue: 0, orders: 0, workers: 0 });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch all data in parallel
                const [ordersRes, clientsRes, workersRes] = await Promise.all([
                    fetch('http://localhost:5001/api/orders'),
                    fetch('http://localhost:5001/api/client-work'),
                    fetch('http://localhost:5001/api/workers')
                ]);

                const orders = await ordersRes.json();
                const clients = await clientsRes.json();
                const workers = await workersRes.json();

                // Calculate Revenue (Orders + Client Projects)
                const orderRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
                const clientRevenue = clients.reduce((sum, c) => sum + (c.receivedAmount || 0), 0);
                
                // Calculate Counts
                const pendingOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
                const activeWorkers = workers.filter(w => w.status === 'Active').length;

                setStats({
                    revenue: orderRevenue + clientRevenue,
                    orders: pendingOrders,
                    workers: activeWorkers
                });

            } catch (err) { console.error("Dashboard Error:", err); }
        };
        fetchData();
    }, []);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Revenue</h3>
                            <p className="text-3xl font-bold text-gray-900 mt-2">₹{stats.revenue.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="bg-green-100 p-2 rounded-lg text-green-600"><IndianRupeeIcon size={24}/></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Pending Orders</h3>
                            <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.orders}</p>
                        </div>
                        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><ShoppingCart size={24}/></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Active Workers</h3>
                            <p className="text-3xl font-bold text-orange-600 mt-2">{stats.workers}</p>
                        </div>
                        <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><Users size={24}/></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper icon
const IndianRupeeIcon = ({size}) => <DollarSign size={size} />;