import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const ForgotPassword = () => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate("");

  const handleNewPassword = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmNewPassword) {
      return toast.error("Please fill both fields!");
    }

    if (newPassword !== confirmNewPassword) {
      return toast.error("Passwords do not match!");
    }

    const token = localStorage.getItem("token");
    if (!token) {
      return toast.error("Please login first!");
    }

    const API = "http://localhost:8000/api/users/forgot-password";

    try {
      setLoading(true);

      const res = await fetch(API, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          newPassword,
          confirmNewPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        return toast.error(data?.message || "Failed to update password!");
      }

      toast.success(data?.message || "Password updated successfully!");
      setNewPassword("");
      setConfirmNewPassword("");
      navigate("/profile");
    } catch (error) {
      toast.error(error?.message || "Failed to update password!");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p className="text-center animate-pulse mt-10">Loading...</p>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-8">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
          <p className="text-sm text-gray-500 mt-1">
            Enter your new password below
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleNewPassword}>
          <div>
            <label
              htmlFor="newPassword"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition"
            />
          </div>

          <div>
            <label
              htmlFor="confirmNewPassword"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Confirm New Password
            </label>
            <input
              type="password"
              id="confirmNewPassword"
              name="confirmNewPassword"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 rounded-lg transition"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
