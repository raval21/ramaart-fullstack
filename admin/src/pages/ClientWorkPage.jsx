import React, { useState, useEffect } from "react";
import { Calendar, User, Phone, Clock, Briefcase, Plus, X, Save, Trash2, IndianRupee } from "lucide-react";

export default function ClientWorkPage() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false); // New Payment Modal
  const [selectedProject, setSelectedProject] = useState(null);    // Selected for payment
  const [paymentAmount, setPaymentAmount] = useState("");          // Amount being added
  const [loading, setLoading] = useState(false);

  // Form State for New Project
  const [formData, setFormData] = useState({
    clientName: "", projectTitle: "", mobile: "", startDate: "", deadline: "", totalAmount: "", receivedAmount: "0", status: "Not Started",
  });

  // 1. Fetch Data
  const fetchProjects = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/client-work");
      const data = await response.json();
      setProjects(data);
    } catch (error) { console.error("Error:", error); }
  };

  useEffect(() => { fetchProjects(); }, []);

  // 2. Handle New Project Input
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // 3. Save New Project
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await fetch("http://localhost:5001/api/client-work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
    });
    setShowModal(false);
    fetchProjects();
    setLoading(false);
  };

  // 4. Delete Project
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    await fetch(`http://localhost:5001/api/client-work/${id}`, { method: "DELETE" });
    fetchProjects();
  };

  // 5. Update Payment Logic
  const handleUpdatePayment = async (e) => {
      e.preventDefault();
      if(!selectedProject) return;

      // Calculate new total received
      const newReceivedTotal = Number(selectedProject.receivedAmount) + Number(paymentAmount);
      
      // If fully paid, we can auto-mark as Completed (optional)
      // const newStatus = newReceivedTotal >= selectedProject.totalAmount ? "Completed" : selectedProject.status;

      await fetch(`http://localhost:5001/api/client-work/${selectedProject._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
              receivedAmount: newReceivedTotal,
              // status: newStatus 
          }),
      });

      alert("Payment Updated!");
      setShowPaymentModal(false);
      setPaymentAmount("");
      fetchProjects();
  };

  return (
    <div className="p-6 relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Client Projects</h1>
          <p className="text-gray-500 text-sm">Track custom work and payments.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2 shadow-md">
          <Plus size={18} /> New Project
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {projects.length === 0 ? <div className="text-center py-10 text-gray-500">No projects found.</div> : (
          projects.map((work) => {
            const balance = work.totalAmount - work.receivedAmount;
            return (
              <div key={work._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-6">
                {/* Left: Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{work.projectTitle}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600`}>{work.status}</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-gray-500">
                    <div className="flex items-center gap-1"><User size={16}/> {work.clientName}</div>
                    <div className="flex items-center gap-1"><Phone size={16}/> {work.mobile}</div>
                  </div>
                </div>

                {/* Right: Money & Actions */}
                <div className="flex-1 bg-gray-50 p-4 rounded-lg min-w-[250px]">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Total Bill:</span>
                    <span className="font-bold">₹{work.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Received:</span>
                    <span className="font-bold text-green-600">₹{work.receivedAmount}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between items-center mb-3">
                    <span className="text-xs font-bold uppercase text-gray-400">Balance Due</span>
                    <span className={`text-lg font-bold ${balance > 0 ? "text-red-600" : "text-green-600"}`}>
                      ₹{balance}
                    </span>
                  </div>
                  
                  <div className="flex justify-end gap-3">
                    <button 
                        onClick={() => { setSelectedProject(work); setShowPaymentModal(true); }}
                        className="bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded text-xs font-bold hover:bg-indigo-200 transition flex items-center gap-1"
                    >
                        <IndianRupee size={14}/> Update Payment
                    </button>
                    <button onClick={() => handleDelete(work._id)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* --- NEW PROJECT MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400"><X size={24} /></button>
            <h2 className="text-xl font-bold mb-6">Add New Project</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input required name="clientName" placeholder="Client Name" onChange={handleChange} className="w-full border p-2 rounded" />
                <input required name="mobile" placeholder="Mobile" onChange={handleChange} className="w-full border p-2 rounded" />
                <input required name="projectTitle" placeholder="Project Title" onChange={handleChange} className="w-full border p-2 rounded" />
                <div className="grid grid-cols-2 gap-4">
                    <input type="date" required name="startDate" onChange={handleChange} className="w-full border p-2 rounded" />
                    <input type="date" required name="deadline" onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <input type="number" required name="totalAmount" placeholder="Total Amount" onChange={handleChange} className="w-full border p-2 rounded" />
                    <input type="number" required name="receivedAmount" placeholder="Advance (0 if none)" onChange={handleChange} className="w-full border p-2 rounded" />
                </div>
                <button className="w-full bg-indigo-600 text-white py-2 rounded font-bold">Save Project</button>
            </form>
          </div>
        </div>
      )}

      {/* --- UPDATE PAYMENT MODAL --- */}
      {showPaymentModal && selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl relative">
            <button onClick={() => setShowPaymentModal(false)} className="absolute top-4 right-4 text-gray-400"><X size={24} /></button>
            <h2 className="text-xl font-bold mb-2">Receive Payment</h2>
            <p className="text-sm text-gray-500 mb-4">For: {selectedProject.projectTitle}</p>
            
            <form onSubmit={handleUpdatePayment} className="space-y-4">
                <div className="bg-gray-50 p-3 rounded border">
                    <div className="flex justify-between text-sm"><span>Total:</span><span>₹{selectedProject.totalAmount}</span></div>
                    <div className="flex justify-between text-sm"><span>Already Paid:</span><span className="text-green-600">₹{selectedProject.receivedAmount}</span></div>
                    <div className="flex justify-between font-bold text-red-600 mt-1 pt-1 border-t"><span>Pending:</span><span>₹{selectedProject.totalAmount - selectedProject.receivedAmount}</span></div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount Received Now</label>
                    <input 
                        type="number" 
                        autoFocus
                        required 
                        value={paymentAmount} 
                        onChange={(e) => setPaymentAmount(e.target.value)} 
                        className="w-full border-2 border-indigo-100 rounded-lg p-2 text-lg font-bold text-indigo-900 outline-none focus:border-indigo-500" 
                        placeholder="e.g. 500" 
                    />
                </div>
                
                <button className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 shadow-lg">Update Balance</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}