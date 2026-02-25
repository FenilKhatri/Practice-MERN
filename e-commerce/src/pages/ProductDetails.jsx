import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const ProductDetails = () => {
  const [productDetails, setProductDetails] = useState("");
  const { productId } = useParams();
  const navigate = useNavigate();

  const fetchProductDetails = async () => {
    const API = `http://localhost:8000/api/products/${productId}`;

    try {
      const res = await fetch(API, {
        method: "GET",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.message || "Failed to fetch product details!");
      }
      setProductDetails(data?.product || []);
    } catch (error) {
      toast.error(error?.message || "Failed to fetch!");
    }
  };

  useEffect(() => {
    fetchProductDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNavigate = () => {
    navigate(-1);
  };

  const handleAddToCart = async (productId) => {
    const API = `http://localhost:8000/api/users/cart/${productId}`;
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity: 1 }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.message || "Failed to add product!");
      }
      toast.success("Added to cart!");
    } catch (error) {
      toast.error(error?.message || "Failed to add!");
    }
  };

  return (
    <>
      <div className="max-w-6xl mx-auto p-5 md:p-10">
        <button
          className="bg-emerald-200 text-emerald-900 font-bold py-2 px-4 rounded-xl! hover:bg-emerald-300 transition-all"
          onClick={handleNavigate}
        >
          Back
        </button>
        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* ✅ Product Image */}
          <div className="bg-gray-50 rounded-2xl flex items-center justify-center p-6">
            <img
              src={`http://localhost:8000/uploads/${productDetails.productImage}`}
              alt={productDetails.productName}
              className="max-h-100 object-contain hover:scale-105 transition duration-300"
            />
          </div>

          {/* ✅ Product Info */}
          <div className="flex flex-col justify-between space-y-5">
            {/* Title */}
            <div>
              <h2 className="text-3xl font-bold text-gray-800">
                {productDetails.productName}
              </h2>

              <p className="text-gray-500 mt-3 leading-relaxed">
                {productDetails.productDescription}
              </p>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-4xl font-extrabold text-emerald-600">
                ₹{productDetails.productPrice}
              </span>

              <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-semibold">
                In Stock
              </span>
            </div>

            {/* Quantity + Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                className="flex-1 bg-emerald-600 text-white py-3 rounded-xl! font-semibold hover:bg-emerald-700 transition"
                onClick={() => handleAddToCart(productDetails._id)}
              >
                Add To Cart
              </button>

              <button className="flex-1 bg-blue-600 text-white py-3 rounded-xl! font-semibold hover:bg-blue-800 transition">
                Buy Now
              </button>
            </div>

            {/* Extra Info */}
            <div className="border-t pt-4 text-sm text-gray-500 space-y-1">
              <p>✅ Free Delivery Available</p>
              <p>🔄 7 Days Replacement</p>
              <p>🔒 Secure Payment</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetails;
