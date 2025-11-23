import React, { useState, useEffect } from "react";
import { Phone, MapPin, User, Calendar, Plus, X, Save, Users, CreditCard, History } from "lucide-react";

export default function WorkersPage() {
  const [workers, setWorkers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null); 
  
  // Add Worker Form State
  const [formData, setFormData] = useState({
    name: "", role: "Artisan", phone: "", address: "", salaryPerMonth: "", status: "Active"
  });

  // Management Form State (Attendance / Advance / Salary)
  const [mgmtData, setMgmtData] = useState({ 
    type: 'Attendance', 
    status: 'Present', 
    amount: '', 
    note: '',
    month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }), // Sets default to current month
    paymentMethod: 'Cash'
  });

  // 1. Fetch Workers
  const fetchWorkers = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/workers");
      const data = await response.json();
      setWorkers(data);
    } catch (error) { console.error("Error", error); }
  };

  useEffect(() => { fetchWorkers(); }, []);

  // 2. Add New Worker Logic
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    await fetch("http://localhost:5001/api/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
    });
    setShowAddModal(false);
    fetchWorkers();
  };

  // 3. Manage Logic (Attendance / Advance / Pay Salary)
  const handleMgmtSubmit = async (e) => {
    e.preventDefault();
    
    // Determine the correct API endpoint
    let endpoint = '';
    if (mgmtData.type === 'Attendance') endpoint = 'attendance';
    else if (mgmtData.type === 'Advance') endpoint = 'advance';
    else if (mgmtData.type === 'Salary') endpoint = 'pay-salary';
    
    await fetch(`http://localhost:5001/api/workers/${selectedWorker._id}/${endpoint}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mgmtData),
    });
    
    alert("Record Updated Successfully!");
    setSelectedWorker(null); 
    fetchWorkers();
  };

  // 4. Calculate Financials
  const calculateSalary = (worker) => {
    const dailyRate = worker.salaryPerMonth / 30;
    
    // Earnings
    const daysPresent = worker.attendance?.filter(a => a.status === 'Present').length || 0;
    const halfDays = worker.attendance?.filter(a => a.status === 'Half Day').length || 0;
    const totalEarned = (dailyRate * daysPresent) + ((dailyRate / 2) * halfDays);
    
    // Deductions
    const totalAdvances = worker.advances?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
    const totalSalaryPaid = worker.salaryHistory?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
    
    // Final Pending Payout
    const payout = totalEarned - totalAdvances - totalSalaryPaid;
    
    return { 
        days: daysPresent + (halfDays * 0.5),
        earned: Math.round(totalEarned), 
        advances: totalAdvances, 
        paid: totalSalaryPaid,
        pending: Math.round(payout) 
    };
  };

  // 5. Helper: Generate Month Options Dynamically (Current + Past 11 Months)
  const getMonthOptions = () => {
    const options = [];
    const today = new Date();
    for (let i = 0; i < 12; i++) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthStr = d.toLocaleString('default', { month: 'long', year: 'numeric' });
        options.push(monthStr);
    }
    return options;
  };

  return (
    <div className="p-6 relative">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Workers & Payroll</h1>
        <button onClick={() => setShowAddModal(true)} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 flex items-center gap-2">
          <Plus size={18} /> Add Worker
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workers.map((worker) => {
            const stats = calculateSalary(worker);
            return (
            <div key={worker._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                            {worker.name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">{worker.name}</h3>
                            <p className="text-xs text-indigo-600">{worker.role}</p>
                        </div>
                    </div>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs h-fit">{worker.status}</span>
                </div>

                {/* Salary Snippet */}
                <div className="mt-4 bg-gray-50 p-3 rounded-lg text-sm space-y-1">
                    <div className="flex justify-between text-gray-600">
                        <span>Days Worked:</span> <span className="font-bold">{stats.days}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                        <span>Total Earned:</span> <span className="font-bold">₹{stats.earned}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                        <span>Advances Taken:</span> <span className="text-red-500 font-bold">-₹{stats.advances}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                        <span>Salary Paid:</span> <span className="text-green-600 font-bold">-₹{stats.paid}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-1 mt-1">
                        <span>Pending to Pay:</span> <span className={`font-bold ${stats.pending > 0 ? "text-red-600" : "text-gray-400"}`}>₹{stats.pending}</span>
                    </div>
                </div>

                <button onClick={() => setSelectedWorker(worker)} className="w-full mt-4 border border-indigo-600 text-indigo-600 py-2 rounded-lg text-sm font-medium hover:bg-indigo-50 transition">
                    Manage & Pay
                </button>
            </div>
        )})}
      </div>

      {/* --- ADD WORKER MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4"><X size={20} /></button>
            <h2 className="text-xl font-bold mb-4">Add New Worker</h2>
            <form onSubmit={handleAddSubmit} className="space-y-3">
                <input placeholder="Name" className="w-full border p-2 rounded" onChange={e => setFormData({...formData, name: e.target.value})} />
                <input placeholder="Role" className="w-full border p-2 rounded" onChange={e => setFormData({...formData, role: e.target.value})} />
                <input placeholder="Phone" className="w-full border p-2 rounded" onChange={e => setFormData({...formData, phone: e.target.value})} />
                <input placeholder="Address" className="w-full border p-2 rounded" onChange={e => setFormData({...formData, address: e.target.value})} />
                <input type="number" placeholder="Monthly Salary" className="w-full border p-2 rounded" onChange={e => setFormData({...formData, salaryPerMonth: e.target.value})} />
                <button className="w-full bg-indigo-600 text-white py-2 rounded">Save</button>
            </form>
          </div>
        </div>
      )}

      {/* --- MANAGE MODAL (Attendance / Advance / Salary) --- */}
      {selectedWorker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setSelectedWorker(null)} className="absolute top-4 right-4"><X size={20} /></button>
            <h2 className="text-xl font-bold mb-1">Manage {selectedWorker.name}</h2>
            
            {/* Tabs */}
            <div className="flex gap-2 mb-4 bg-gray-100 p-1 rounded-lg mt-4">
                <button onClick={() => setMgmtData({...mgmtData, type: 'Attendance'})} 
                    className={`flex-1 py-1 text-sm rounded-md font-medium transition ${mgmtData.type === 'Attendance' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>
                    Attendance
                </button>
                <button onClick={() => setMgmtData({...mgmtData, type: 'Advance'})} 
                    className={`flex-1 py-1 text-sm rounded-md font-medium transition ${mgmtData.type === 'Advance' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>
                    Advance
                </button>
                <button onClick={() => setMgmtData({...mgmtData, type: 'Salary'})} 
                    className={`flex-1 py-1 text-sm rounded-md font-medium transition ${mgmtData.type === 'Salary' ? 'bg-white shadow text-green-600' : 'text-gray-500'}`}>
                    Pay Salary
                </button>
            </div>

            <form onSubmit={handleMgmtSubmit} className="space-y-4">
                {/* ATTENDANCE TAB */}
                {mgmtData.type === 'Attendance' && (
                    <div>
                        <label className="block text-sm font-medium mb-2">Today's Status</label>
                        <select className="w-full border p-2 rounded" onChange={e => setMgmtData({...mgmtData, status: e.target.value})}>
                            <option value="Present">Present (Full Day)</option>
                            <option value="Half Day">Half Day</option>
                            <option value="Absent">Absent</option>
                            <option value="Holiday">Holiday (Paid)</option>
                        </select>
                    </div>
                )}

                {/* ADVANCE TAB */}
                {mgmtData.type === 'Advance' && (
                    <div>
                        <label className="block text-sm font-medium mb-2">Advance Amount (₹)</label>
                        <input type="number" className="w-full border p-2 rounded" placeholder="e.g. 500" 
                            onChange={e => setMgmtData({...mgmtData, amount: e.target.value})} />
                        <input type="text" className="w-full border p-2 rounded mt-2" placeholder="Note (e.g. for medical)" 
                            onChange={e => setMgmtData({...mgmtData, note: e.target.value})} />
                    </div>
                )}

                {/* SALARY PAYMENT TAB */}
                {mgmtData.type === 'Salary' && (
                    <div>
                         <div className="bg-green-50 p-3 rounded mb-4 text-sm text-green-800 border border-green-200">
                            Current Pending Amount: <strong>₹{calculateSalary(selectedWorker).pending}</strong>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium mb-2">For Month</label>
                                <select 
                                    className="w-full border p-2 rounded" 
                                    onChange={e => setMgmtData({...mgmtData, month: e.target.value})}
                                    value={mgmtData.month}
                                >
                                    {getMonthOptions().map((month) => (
                                        <option key={month} value={month}>{month}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Amount (₹)</label>
                                <input type="number" className="w-full border p-2 rounded" placeholder="Amount" 
                                onChange={e => setMgmtData({...mgmtData, amount: e.target.value})} />
                            </div>
                        </div>
                        <div className="mt-3">
                             <label className="block text-sm font-medium mb-2">Payment Method</label>
                             <select className="w-full border p-2 rounded" onChange={e => setMgmtData({...mgmtData, paymentMethod: e.target.value})}>
                                <option>Cash</option>
                                <option>Online / UPI</option>
                                <option>Cheque</option>
                            </select>
                        </div>
                    </div>
                )}

                <button className="w-full bg-indigo-600 text-white py-2 rounded font-bold hover:bg-indigo-700">
                    {mgmtData.type === 'Salary' ? 'Confirm Payment' : 'Update Record'}
                </button>
            </form>

            {/* PAYMENT HISTORY SECTION */}
            {selectedWorker.salaryHistory && selectedWorker.salaryHistory.length > 0 && (
                <div className="mt-8 border-t pt-4">
                    <h3 className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2"><History size={16}/> Payment History</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                        {selectedWorker.salaryHistory.map((rec, index) => (
                            <div key={index} className="flex justify-between text-sm bg-gray-50 p-2 rounded border">
                                <div>
                                    <p className="font-medium text-gray-800">{rec.month}</p>
                                    <p className="text-xs text-gray-500">{new Date(rec.date).toLocaleDateString()} • {rec.paymentMethod}</p>
                                </div>
                                <span className="font-bold text-green-600">₹{rec.amount}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}