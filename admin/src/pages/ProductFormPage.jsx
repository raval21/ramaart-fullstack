import React, { useState } from "react";
import { Upload, X, Save, ArrowLeft, IndianRupee } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProductFormPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]); 
  const [previewUrls, setPreviewUrls] = useState([]); 

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",           // This will be the Original Price (High)
    discountedPrice: "", // This will be the Selling Price (Low)
    category: "Womenswear", // Default category updated
    stock: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 4) {
        alert("Maximum 4 images allowed");
        return;
    }
    setImages([...images, ...files]);
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviewUrls([...previewUrls, ...newPreviews]);
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);

    const newPreviews = [...previewUrls];
    newPreviews.splice(index, 1);
    setPreviewUrls(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation: Selling price shouldn't be higher than MRP
    if (parseFloat(formData.discountedPrice) > parseFloat(formData.price)) {
        alert("Selling Price cannot be higher than Original Price!");
        setLoading(false);
        return;
    }

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("price", formData.price); // Original Price (e.g. 1500)
    data.append("discountedPrice", formData.discountedPrice); // Selling Price (e.g. 1200)
    data.append("category", formData.category);
    data.append("stock", formData.stock);

    images.forEach((image) => {
        data.append("images", image);
    });

    try {
        const response = await fetch("http://localhost:5001/api/products", {
            method: "POST",
            body: data, 
        });

        if (response.ok) {
            alert("Product Created Successfully!");
            navigate("/products");
        } else {
            alert("Failed to create product");
        }
    } catch (error) {
        console.error(error);
        alert("Server Error");
    }
    setLoading(false);
  };

  // Calculate discount percentage for preview
  const discountPercent = formData.price && formData.discountedPrice 
    ? Math.round(((formData.price - formData.discountedPrice) / formData.price) * 100) 
    : 0;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 mb-6 hover:text-gray-800 transition">
        <ArrowLeft size={20} /> Back to Products
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Add New Product</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload Section */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Product Images (Max 4)</label>
                <div className="flex flex-wrap gap-4">
                    {previewUrls.map((url, index) => (
                        <div key={index} className="w-24 h-24 relative rounded-lg overflow-hidden border border-gray-300">
                            <img src={url} alt="Preview" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600">
                                <X size={12} />
                            </button>
                        </div>
                    ))}
                    
                    {images.length < 4 && (
                        <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition">
                            <Upload size={24} className="text-gray-400" />
                            <span className="text-xs text-gray-500 mt-1">Upload</span>
                            <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageChange} />
                        </label>
                    )}
                </div>
            </div>

            {/* Text Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                    <input type="text" name="name" required onChange={handleChange} className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Silk Saree / Kurta" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select name="category" onChange={handleChange} className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="Womenswear">Women's Wear</option>
                        <option value="Menswear">Men's Wear</option>
                        <option value="Art">Handicraft & Art</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea name="description" rows="4" required onChange={handleChange} className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Fabric details, size, care instructions..."></textarea>
            </div>

            {/* PRICING SECTION */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2"><IndianRupee size={16}/> Pricing Strategy</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Original Price (MRP)</label>
                        <input 
                            type="number" 
                            name="price" 
                            required 
                            onChange={handleChange} 
                            className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-indigo-500" 
                            placeholder="e.g. 1500" 
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-green-600 mb-1">Selling Price (Discounted)</label>
                        <input 
                            type="number" 
                            name="discountedPrice" 
                            required 
                            onChange={handleChange} 
                            className="w-full border-2 border-green-100 rounded-lg p-2 outline-none focus:ring-2 focus:ring-green-500 bg-white" 
                            placeholder="e.g. 1200" 
                        />
                    </div>
                    <div className="flex items-center justify-center">
                        {discountPercent > 0 && (
                            <div className="text-center">
                                <span className="block text-2xl font-bold text-green-600">{discountPercent}% OFF</span>
                                <span className="text-xs text-gray-400">Customer saves ₹{formData.price - formData.discountedPrice}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
                <input type="number" name="stock" required onChange={handleChange} className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. 50" />
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 flex items-center gap-2">
                    {loading ? "Saving..." : <><Save size={20} /> Save Product</>}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
}