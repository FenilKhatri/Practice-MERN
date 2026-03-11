import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { NavLink, useNavigate } from "react-router-dom";

const Cart = () => {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [razorpayReady, setRazorpayReady] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const formatINR = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(n || 0));

  // ✅ Load Razorpay checkout script
  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  // ✅ Fetch Cart
  const fetchCart = async () => {
    if (!token) {
      toast.error("Please login again!");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:8000/api/cart", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Failed to load cart!");
        return;
      }

      setCart(data?.cart || { items: [] });
    } catch (err) {
      toast.error(err?.message || "Failed to fetch cart!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
    loadRazorpayScript().then((ok) => setRazorpayReady(ok));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const items = cart?.items || [];

  // ✅ Totals
  const summary = useMemo(() => {
    let itemsCount = 0;
    let subtotal = 0;

    items.forEach((it) => {
      const product = it?.productId;
      const price = Number(product?.productPrice) || 0;
      const qty = Number(it?.quantity) || 0;

      itemsCount += qty;
      subtotal += price * qty;
    });

    const shipping = subtotal > 999 ? 0 : 49;
    const total = subtotal + shipping;

    return { itemsCount, subtotal, shipping, total };
  }, [items]);

  // ✅ Update quantity
  const updateQuantity = async (productId, action) => {
    if (!token) return toast.error("Please login again!");

    try {
      const res = await fetch("http://localhost:8000/api/cart/quantity", {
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

      setCart(data?.cart || { items: [] });
    } catch (err) {
      toast.error(err?.message || "Failed to update quantity!");
    }
  };

  // ✅ Remove item
  const removeItem = async (productId) => {
    if (!token) return toast.error("Please login again!");

    try {
      const res = await fetch(
        `http://localhost:8000/api/cart/remove/${productId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Failed to remove item!");
        return;
      }

      setCart(data?.cart || { items: [] });
      toast.success(data?.message || "Item removed!");
    } catch (err) {
      toast.error(err?.message || "Failed to remove item!");
    }
  };

  // ✅ Open Razorpay
  const openRazorpay = (razorpayOrder, orderId) => {
    if (!window.Razorpay) {
      toast.error("Razorpay SDK not loaded!");
      return;
    }

    const options = {
      key: import.meta.env.KEY_ID || "rzp_test_SKGQEH9dGlzNiN",
      amount: razorpayOrder.amount, // paise
      currency: razorpayOrder.currency,
      name: "Grocery Store",
      description: "Cart Payment",
      order_id: razorpayOrder.id,

      handler: async (response) => {
        try {
          const res = await fetch("http://localhost:8000/api/orders/verify", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const data = await res.json();

          if (!res.ok) {
            toast.error(data?.message || "Payment verification failed!");
            return;
          }

          toast.success(data?.message || "Payment success!");
          fetchCart(); // cart clears on backend
          navigate("/orders");
        } catch (err) {
          toast.error(err?.message || "Verification request failed!");
        } finally {
          setPayLoading(false);
        }
      },
      theme: { color: "#10b981" },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (resp) => {
      toast.error(resp?.error?.description || "Payment failed!");
      setPayLoading(false);
    });
    rzp.open();
  };

  // ✅ Checkout (creates order + returns razorpay order)
  const handleCheckout = async () => {
    if (!token) return toast.error("Please login again!");
    if (!items.length) return toast.error("Cart is empty!");
    if (!razorpayReady) return toast.error("Payment gateway loading...");

    try {
      setPayLoading(true);

      const res = await fetch("http://localhost:8000/api/orders/place", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ method: "RAZORPAY" }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Failed to place order!");
        setPayLoading(false);
        return;
      }

      // expects: { orderId, razorpayOrder }
      openRazorpay(data.razorpayOrder, data.orderId);
    } catch (err) {
      toast.error(err?.message || "Checkout failed!");
      setPayLoading(false);
    }
  };

  return (
    <section className="p-4 md:p-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Your Cart</h2>

        <NavLink
          to="/products"
          className="text-blue-600! font-semibold border-2 rounded-xl px-3 py-2 hover:text-white! hover:bg-blue-700 transition-all"
        >
          ← Continue Shopping
        </NavLink>
      </div>

      {loading ? (
        <p className="text-center text-gray-600">Loading...</p>
      ) : items.length === 0 ? (
        <div className="border rounded-2xl p-8 text-center text-gray-600">
          <p className="text-lg font-semibold">Your cart is empty</p>
          <p className="text-sm mt-1">Add items to start shopping.</p>
          <NavLink
            to="/products"
            className="inline-block mt-4 bg-emerald-600 text-white px-5 py-2 rounded-xl font-semibold hover:bg-emerald-700 transition-all"
          >
            Browse Products
          </NavLink>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((it, index) => {
              const p = it?.productId;
              const price = Number(p?.productPrice) || 0;
              const qty = Number(it?.quantity) || 0;
              const lineTotal = price * qty;

              return (
                <div key={index} className="border rounded-xl p-4 shadow-sm">
                  <div className="flex gap-4 items-center">
                    <div className="h-20 w-20 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden">
                      {p?.productImage ? (
                        <img
                          src={`http://localhost:8000/uploads/${p.productImage}`}
                          alt={p?.productName}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">No Image</span>
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold">{p?.productName}</p>
                      <p className="text-sm text-gray-500">
                        {formatINR(price)}
                      </p>

                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex items-center gap-2 border rounded-lg px-2 py-1">
                          <button
                            onClick={() => updateQuantity(p?._id, "dec")}
                            className="px-2 text-lg font-bold hover:text-emerald-600"
                          >
                            −
                          </button>

                          <span className="min-w-6 text-center">{qty}</span>

                          <button
                            onClick={() => updateQuantity(p?._id, "inc")}
                            className="px-2 text-lg font-bold hover:text-emerald-600"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(p?._id)}
                          className="text-sm font-semibold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="font-bold text-lg">{formatINR(lineTotal)}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="border rounded-xl p-5 h-fit">
            <h3 className="font-bold text-lg mb-4">Summary</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Items</span>
                <span>{summary.itemsCount}</span>
              </div>

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(summary.subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {summary.shipping === 0
                    ? "Free"
                    : formatINR(summary.shipping)}
                </span>
              </div>

              <div className="border-t pt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-emerald-600">
                  {formatINR(summary.total)}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={payLoading}
              className="w-full mt-5 bg-emerald-600 text-white py-3 rounded-2xl! hover:rounded-full hover:bg-emerald-700 transition-all disabled:opacity-60"
            >
              {payLoading ? "Processing..." : "Place Order"}
            </button>

            <NavLink
              to="/orders"
              className="block text-center mt-3 text-sm font-semibold text-gray-600 hover:underline"
            >
              View Orders →
            </NavLink>
          </div>
        </div>
      )}
    </section>
  );
};

export default Cart;