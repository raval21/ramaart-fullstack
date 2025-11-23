import React, { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, Package } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");

  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/products");
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure? This will delete the product permanently.")) return;
    try {
        await fetch(`http://localhost:5001/api/products/${id}`, { method: "DELETE" });
        fetchProducts();
    } catch (error) {
        alert("Error deleting product");
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-2xl font-bold text-gray-800">Products Inventory</h1>
            <p className="text-gray-500 text-sm">Manage your idols, decor, and art pieces.</p>
        </div>
        <Link to="/products/new" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 shadow-md">
          <Plus size={18} /> Add Product
        </Link>
      </div>

      {/* Search Bar */}
      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        <input 
            type="text" 
            placeholder="Search by name or category..." 
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredProducts.length === 0 ? (
            <div className="col-span-full text-center py-20 text-gray-400">
                <Package size={48} className="mx-auto mb-2 opacity-50"/>
                <p>No products found.</p>
            </div>
        ) : (
            filteredProducts.map((product) => (
                <div key={product._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition group">
                    {/* Image Area */}
                    <div className="h-48 bg-gray-100 relative">
                        {product.imageUrls && product.imageUrls.length > 0 ? (
                            <img src={product.imageUrls[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No Image</div>
                        )}
                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold text-indigo-600">
                            ₹{product.price}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{product.category}</span>
                        <h3 className="font-bold text-gray-800 text-lg truncate">{product.name}</h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
                        
                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                            <span className={`text-xs font-medium px-2 py-1 rounded ${product.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                {product.stock > 0 ? `${product.stock} in Stock` : "Out of Stock"}
                            </span>
                            <div className="flex gap-2">
                                <Link to={`/products/edit/${product._id}`} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition">
                                    <Edit size={16} />
                                </Link>
                                <button onClick={() => handleDelete(product._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
}