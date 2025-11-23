import React, { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, DollarSign, Download } from "lucide-react";

export default function FinancesPage() {
  const [financials, setFinancials] = useState({ income: 0, expense: 0, profit: 0 });
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const loadData = async () => {
        try {
            const [ordersRes, clientsRes, workersRes] = await Promise.all([
                fetch('http://localhost:5001/api/orders'),
                fetch('http://localhost:5001/api/client-work'),
                fetch('http://localhost:5001/api/workers')
            ]);

            const orders = await ordersRes.json();
            const clients = await clientsRes.json();
            const workers = await workersRes.json();

            // 1. Calculate Income
            const orderIncome = orders.reduce((sum, o) => sum + o.totalAmount, 0);
            const clientIncome = clients.reduce((sum, c) => sum + c.receivedAmount, 0);
            const totalIncome = orderIncome + clientIncome;

            // 2. Calculate Expenses (Worker Salaries Paid + Advances)
            let totalExpense = 0;
            const expenseList = [];

            workers.forEach(w => {
                // Sum Advances
                const adv = w.advances?.reduce((s, a) => s + a.amount, 0) || 0;
                // Sum Salary History
                const sal = w.salaryHistory?.reduce((s, h) => s + h.amount, 0) || 0;
                
                if(adv + sal > 0) {
                    totalExpense += (adv + sal);
                    expenseList.push({ desc: `Salary/Advance: ${w.name}`, amount: adv + sal, date: 'Ongoing', type: 'Expense' });
                }
            });

            // 3. Build Transaction List (Recent 5 Orders + Expenses)
            const incomeList = orders.slice(0, 5).map(o => ({
                desc: `Order #${o._id.slice(-4)} - ${o.customerName}`,
                amount: o.totalAmount,
                date: new Date(o.date).toLocaleDateString(),
                type: 'Income'
            }));

            setTransactions([...incomeList, ...expenseList].slice(0, 10)); // Show top 10 mixed
            setFinancials({ income: totalIncome, expense: totalExpense, profit: totalIncome - totalExpense });

        } catch (err) { console.error(err); }
    };
    loadData();
  }, []);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Financial Overview</h1>
        <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 flex items-center gap-2">
          <Download size={18} /> Download Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         {/* Income */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between">
                <div>
                    <p className="text-gray-500 text-sm font-medium">Total Income</p>
                    <h3 className="text-3xl font-bold text-gray-900 mt-2">₹{financials.income.toLocaleString('en-IN')}</h3>
                </div>
                <div className="bg-green-100 p-2 rounded-lg text-green-600"><TrendingUp size={24} /></div>
            </div>
         </div>

         {/* Expense */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between">
                <div>
                    <p className="text-gray-500 text-sm font-medium">Total Expenses (Salaries)</p>
                    <h3 className="text-3xl font-bold text-red-600 mt-2">₹{financials.expense.toLocaleString('en-IN')}</h3>
                </div>
                <div className="bg-red-100 p-2 rounded-lg text-red-600"><TrendingDown size={24} /></div>
            </div>
         </div>

         {/* Profit */}
         <div className="bg-indigo-600 p-6 rounded-xl shadow-md border border-indigo-700 text-white">
            <div className="flex justify-between">
                <div>
                    <p className="text-indigo-200 text-sm font-medium">Net Profit</p>
                    <h3 className="text-3xl font-bold mt-2">₹{financials.profit.toLocaleString('en-IN')}</h3>
                </div>
                <div className="bg-indigo-500 p-2 rounded-lg text-indigo-100"><DollarSign size={24} /></div>
            </div>
         </div>
      </div>

      {/* Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100"><h3 className="font-bold text-gray-800">Recent Transactions</h3></div>
        <table className="w-full text-left border-collapse">
          <tbody className="text-gray-700 text-sm">
            {transactions.map((txn, i) => (
              <tr key={i} className="hover:bg-gray-50 transition border-b last:border-b-0">
                <td className="p-4 font-medium text-gray-800">{txn.desc}<div className="text-xs text-gray-500">{txn.date}</div></td>
                <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${txn.type === "Income" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{txn.type}</span></td>
                <td className={`p-4 font-bold text-right ${txn.type === "Income" ? "text-green-600" : "text-red-600"}`}>₹{txn.amount.toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}