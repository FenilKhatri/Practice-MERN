import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Fetch all products
  const handleProducts = async () => {
    const API = "http://localhost:8000/api/products/all-products";

    try {
      setLoading(true);

      const res = await fetch(API, { method: "GET" });
      const data = await res.json();

      if (!res.ok) {
        return toast.error(data?.message || "Failed to fetch products!");
      }

      setProducts(data?.products || []);
    } catch (error) {
      toast.error(error?.message || "Failed to fetch products!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleProducts();
  }, []);

  // ✅ View product details page
  const viewProductDetails = (productId) => {
    if (!productId) return toast.error("Product ID missing!");
    navigate(`/products/${productId}`);
  };

  const addToCart = async (productId) => {
    const API = "http://localhost:8000/api/cart/add";

    try {
      const token = localStorage.getItem("token");
      if (!token) return toast.error("Please login again!");

      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        return toast.error(data?.message || "Failed to add to cart!");
      }

      toast.success(data?.message || "Added to cart!");
      console.log("Cart:", data.cart);
    } catch (error) {
      toast.error(error?.message || "Failed to add to cart!");
    }
  };

  return (
    <>
      <h2 className="text-2xl text-center mt-5 font-bold text-gray-800">
        Products
      </h2>

      {loading ? (
        <p className="text-center mt-10 text-gray-600">Loading products...</p>
      ) : (
        <div className="m-3 md:m-10">
          {products.length === 0 ? (
            <p className="text-center text-gray-600">No products found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all overflow-hidden"
                >
                  {/* Image */}
                  <div className="bg-gray-50 h-48 flex items-center justify-center p-4">
                    <img
                      src={`http://localhost:8000/uploads/${product.productImage}`}
                      alt={product.productName}
                      className="h-full w-full object-contain transition-all"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-2">
                    <h3 className="font-semibold text-gray-800 text-lg line-clamp-1">
                      {product.productName}
                    </h3>

                    <p className="text-sm text-gray-500 line-clamp-2">
                      {product.productDescription}
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <p className="text-lg font-bold text-emerald-600">
                        ₹{product.productPrice}
                      </p>

                      <div className="flex items-center justify-center gap-2">
                        {/* ✅ View */}
                        <button
                          className="px-3 py-1 text-sm bg-green-100 text-green-600 rounded-lg! hover:rounded-2xl hover:bg-green-600 hover:text-white transition-all"
                          onClick={() => viewProductDetails(product._id)}
                        >
                          View
                        </button>

                        {/* ✅ Add to cart */}
                        <button
                          className="px-3 py-1 text-sm bg-blue-100 text-blue-600 rounded-lg! hover:rounded-2xl hover:bg-blue-600 hover:text-white transition-all"
                          onClick={() => addToCart(product._id)}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Products;
