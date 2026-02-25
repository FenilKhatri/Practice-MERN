import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { NavLink } from "react-router-dom";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleOrders = async () => {
    const API = "http://localhost:8000/api/users/orders";
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please login again!");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(API, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      console.log("API:", data);

      if (!res.ok) {
        toast.error(data?.message || "Failed");
        return;
      }

      setOrders(data?.orders?.items || []);
      console.log("FIRST ITEM:", data?.orders?.items?.[0]);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NORMAL CALCULATION (NO useMemo)
  let itemsCount = 0;
  let subtotal = 0;

  orders.forEach((item) => {
    const price = Number(item?.productId?.productPrice) || 0;
    const quantity = Number(item?.quantity) || 0;

    itemsCount += quantity;
    subtotal += price * quantity;
  });

  const shipping = subtotal > 999 ? 0 : 49;
  const total = subtotal + shipping;

  const formatINR = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(n);

  const handlePayNow = () => {
    toast.info("Payment integration pending");
  };

  const updateQuantity = async (productId, action) => {
    const API = "http://localhost:8000/api/users/orders/quantity";
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(API, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, action }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Failed to update cart!");
        return;
      }

      setOrders(data?.orders?.items || []);
    } catch (err) {
      toast.error(err?.message || "Failed to update quantity!");
    } finally {
      handleOrders();
    }
  };

  
  useEffect(() => {
    handleOrders();
  }, []);

  return (
    <section className="p-4 md:p-10">
      {/* Header */}
      <div className="flex justify-between mb-6">
        <h2 className="text-2xl font-bold">Your Orders</h2>

        <NavLink
          to="/products"
          className="text-blue-600! font-semibold border-2 rounded-xl px-3 relative pt-2 hover:text-white! hover:bg-blue-700 hover:rounded-full! transition-all"
        >
          ← Continue Shopping
        </NavLink>
      </div>

      {loading ? (
        <p className="text-center">Loading...</p>
      ) : orders.length === 0 ? (
        <p className="text-center text-gray-500">No Orders Found</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT SIDE PRODUCTS */}
          <div className="lg:col-span-2 space-y-4">
            {orders.map((item, index) => {
              const product = item?.productId;
              const price = Number(product?.productPrice) || 0; // ✅ FIXED
              const quantity = Number(item?.quantity) || 0;
              const lineTotal = price * quantity;

              return (
                <div key={index} className="border rounded-xl p-4 shadow-sm">
                  <div className="flex gap-4 items-center">
                    <div className="h-20 w-20 bg-gray-50 rounded-lg flex items-center justify-center">
                      {product?.productImage ? (
                        <img
                          src={`http://localhost:8000/uploads/${product.productImage}`}
                          alt={product?.productName}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span>No Image</span>
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold">{product?.productName}</p>

                      <p className="text-sm text-gray-500">
                        Price: {formatINR(price)}
                      </p>

                      <p className="text-sm">Quantity: {quantity}</p>
                    </div>

                    <div className="font-bold flex flex-col justify-between items-center h-full">
                      <p className="price text-lg">{formatINR(lineTotal)}</p>
                      <div className="action-btns flex items-center gap-3 border rounded-lg px-2 py-1">
                        <button
                          onClick={() => updateQuantity(product?._id, "dec")}
                          className="px-2 text-lg font-bold hover:text-emerald-600"
                        >
                          −
                        </button>

                        <p className="min-w-5 text-center mb-0!">{quantity}</p>

                        <button
                          onClick={() => updateQuantity(product?._id, "inc")}
                          className="px-2 text-lg font-bold hover:text-emerald-600"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT PAYMENT SECTION */}
          <div className="border rounded-xl p-5 h-fit">
            <h3 className="font-bold text-lg mb-4">Payment Summary</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Items</span>
                <span>{itemsCount}</span>
              </div>

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : formatINR(shipping)}</span>
              </div>

              <div className="border-t pt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-emerald-600">{formatINR(total)}</span>
              </div>
            </div>

            <button
              onClick={handlePayNow}
              className="w-full mt-5 bg-emerald-600 text-white py-3 rounded-2xl! hover:rounded-full! hover:bg-emerald-700 transition-all"
            >
              Pay Now
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default Orders;
