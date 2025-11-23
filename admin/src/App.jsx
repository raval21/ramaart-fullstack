import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';
import OrdersPage from './pages/OrdersPage';
import WorkersPage from './pages/WorkersPage';
import FinancesPage from './pages/FinancesPage';
import ClientWorkPage from './pages/ClientWorkPage';
import Dashboard from './pages/Dashboard';



const Orders = () => <div className="p-8 font-bold text-gray-700">Order Management System (Coming Soon)</div>;
const Workers = () => <div className="p-8 font-bold text-gray-700">HR & Workers Management (Coming Soon)</div>;
const Finances = () => <div className="p-8 font-bold text-gray-700">Financial Reports (Coming Soon)</div>;

export default function App() {
  return (
    <Routes>
      {/* NO LOGIN PAGE - Goes straight to Layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        
        {/* Product Routes */}
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/edit/:id" element={<ProductFormPage />} />
        
        {/* Future Routes */}
        <Route path="orders" element={<OrdersPage />} />
        <Route path="workers" element={<WorkersPage />} />
        <Route path="finances" element={<FinancesPage />} />
        <Route path="projects" element={<ClientWorkPage />} />
      </Route>
    </Routes>
  );
}