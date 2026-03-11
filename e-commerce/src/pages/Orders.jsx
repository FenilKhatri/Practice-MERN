import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { NavLink } from "react-router-dom";

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const formatINR = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(n || 0));

  const fetchMyOrders = async () => {
    if (!token) {
      toast.error("Please login again!");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:8000/api/orders/my", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Failed to load orders!");
        return;
      }

      setOrders(data?.orders || []);
    } catch (err) {
      toast.error(err?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const badgeClass = (status) => {
    const s = String(status || "").toUpperCase();
    if (s === "PAID") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (s === "PLACED") return "bg-blue-50 text-blue-700 border-blue-200";
    if (s === "SHIPPED") return "bg-purple-50 text-purple-700 border-purple-200";
    if (s === "DELIVERED") return "bg-green-50 text-green-700 border-green-200";
    if (s === "CANCELLED") return "bg-red-50 text-red-700 border-red-200";
    return "bg-gray-50 text-gray-700 border-gray-200";
  };

  return (
    <section className="p-4 md:p-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">My Orders</h2>

        <div className="flex gap-3">
          <NavLink
            to="/cart"
            className="border px-4 py-2 rounded-xl font-semibold hover:bg-gray-50 transition-all"
          >
            ← Cart
          </NavLink>

          <NavLink
            to="/products"
            className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-emerald-700 transition-all"
          >
            Shop →
          </NavLink>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-600">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="border rounded-2xl p-8 text-center text-gray-600">
          <p className="text-lg font-semibold">No orders yet</p>
          <p className="text-sm mt-1">Place an order and it will appear here.</p>
          <NavLink
            to="/products"
            className="inline-block mt-4 bg-emerald-600 text-white px-5 py-2 rounded-xl font-semibold hover:bg-emerald-700 transition-all"
          >
            Browse Products
          </NavLink>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order?._id}
              className="border rounded-2xl p-5 shadow-sm bg-white"
            >
              {/* Top row */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <p className="font-bold text-lg">
                    Order #{String(order?._id || "").slice(-8).toUpperCase()}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order?.createdAt
                      ? new Date(order.createdAt).toLocaleString()
                      : "—"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm px-3 py-1 rounded-full border ${badgeClass(
                      order?.status
                    )}`}
                  >
                    {String(order?.status || "PLACED").toUpperCase()}
                  </span>

                  <span className="text-sm px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                    {formatINR(order?.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="mt-4 space-y-3">
                {(order?.items || []).map((it, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 border rounded-xl p-3"
                  >
                    <div className="h-16 w-16 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden">
                      {it?.image ? (
                        <img
                          src={`http://localhost:8000/uploads/${it.image}`}
                          alt={it?.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">No Image</span>
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold line-clamp-1">{it?.name}</p>
                      <p className="text-sm text-gray-500">
                        {formatINR(it?.price)} × {it?.quantity}
                      </p>
                    </div>

                    <div className="font-bold">{formatINR(it?.lineTotal)}</div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="mt-4 border-t pt-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">{formatINR(order?.subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold">
                    {order?.shipping === 0 ? "Free" : formatINR(order?.shipping)}
                  </span>
                </div>

                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-emerald-600">
                    {formatINR(order?.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default Order;