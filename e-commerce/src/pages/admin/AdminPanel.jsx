import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

const AdminPanel = () => {
  const [view, setView] = useState("list");

  const [productName, setProductName] = useState("");
  const [productImage, setProductImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const imageRef = useRef(null);

  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");

  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);

  const clearForm = () => {
    setProductName("");
    setProductDescription("");
    setProductPrice("");
    setProductImage(null);
    setPreview(null);
    if (imageRef.current) imageRef.current.value = "";
  };

  const allProducts = async () => {
    const API = "http://localhost:8000/api/admin/all-product";
    try {
      const res = await fetch(API);
      const data = await res.json();

      if (!res.ok) {
        return toast.error(data?.message || "Failed to fetch products!");
      }

      setProducts(data?.products || []);
    } catch (error) {
      toast.error(error?.message || "Failed to fetch!");
    }
  };

  useEffect(() => {
    allProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append("productName", productName);
    formData.append("productDescription", productDescription);
    formData.append("productPrice", productPrice);
    if (productImage) formData.append("productImage", productImage);

    const API = "http://localhost:8000/api/admin/product";

    try {
      const res = await fetch(API, { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        return toast.error(data?.message || "Failed to add product!");
      }

      toast.success(data?.message || "Product added!");
      clearForm();
      await allProducts();
      setView("list");
    } catch (error) {
      toast.error(error?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Admin Panel</h2>
            <p className="text-sm text-gray-500">Manage products</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView("add")}
              className="px-4 py-2 rounded-xl! bg-emerald-100 text-emerald-800 hover:bg-emerald-200 font-semibold transition"
            >
              + Add Product
            </button>

            <button
              onClick={allProducts}
              className="px-4 py-2 rounded-xl! bg-gray-100 text-gray-800 hover:bg-gray-200 font-semibold transition"
            >
              Refresh
            </button>

            <button
              onClick={() => setView("list")}
              className="px-4 py-2 rounded-xl! bg-blue-100 text-blue-700 hover:bg-blue-200 font-semibold transition"
            >
              View List
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* ADD VIEW */}
        {view === "add" ? (
          <div className="grid grid-cols-1 gap-6">
            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl shadow p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">Add Product</h3>
                <button
                  type="button"
                  onClick={() => {
                    clearForm();
                    toast.info("Form cleared!");
                  }}
                  className="text-sm px-3 py-2 rounded-xl! bg-gray-200 hover:bg-gray-300 hover:text-white transition"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">
                  Product name
                </label>
                <input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  placeholder="Enter product name..."
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">
                  Product image
                </label>
                <input
                  type="file"
                  ref={imageRef}
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setProductImage(file);

                    if (preview) URL.revokeObjectURL(preview);
                    setPreview(file ? URL.createObjectURL(file) : null);
                  }}
                  className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200"
                />
                <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 m-2 flex flex-col items-center justify-center gap-4 transition hover:shadow-lg">
                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-800">
                    Image Preview
                  </h3>

                  {/* Preview Area */}
                  <div className="w-full h-44 flex items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-300 overflow-hidden">
                    {preview ? (
                      <img
                        src={preview}
                        alt="preview"
                        className="h-full object-contain transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="text-center text-gray-400">
                        <p className="text-sm">No image selected</p>
                        <p className="text-xs">Upload product image</p>
                      </div>
                    )}
                  </div>

                  {/* File Status */}
                  {preview && (
                    <span className="text-xs px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full font-medium">
                      Image Ready ✓
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  placeholder="Write a short description..."
                  rows={4}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">
                  Price
                </label>
                <input
                  value={productPrice}
                  onChange={(e) => setProductPrice(e.target.value)}
                  className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  placeholder="Enter price..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-60 transition"
                >
                  {loading ? "Adding..." : "Add Product"}
                </button>

                <button
                  type="button"
                  onClick={() => setView("list")}
                  className="px-4 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* LIST VIEW */
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <div className="px-4 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                All Products ({products.length})
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr className="text-sm font-semibold text-gray-700">
                    <th className="px-4 py-3 border-b border-gray-200">
                      Sr No.
                    </th>
                    <th className="px-4 py-3 border-b border-gray-200">
                      Product
                    </th>
                    <th className="px-4 py-3 border-b border-gray-200">
                      Description
                    </th>
                    <th className="px-4 py-3 border-b border-gray-200">
                      Price
                    </th>
                    <th className="px-4 py-3 border-b border-gray-200 text-right!">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {products.map((product, index) => (
                    <tr
                      key={product._id || index}
                      className="text-sm text-gray-700 hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3">{index + 1}</td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={`http://localhost:8000/uploads/${product.productImage}`}
                            alt={product.productName}
                            className="h-12 w-12 rounded-xl object-cover border border-gray-200"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              {product.productName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {product._id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        <p className="line-clamp-2">
                          {product.productDescription}
                        </p>
                      </td>

                      <td className="px-4 py-3 font-semibold text-green-700 text-xl">
                        ₹{product.productPrice}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button className="px-3 py-2 rounded-xl! bg-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white transition">
                            Edit
                          </button>
                          <button className="px-3 py-2 rounded-xl! bg-red-100 text-red-700 hover:bg-red-600 hover:text-white transition">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {products.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        No products found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AdminPanel;
