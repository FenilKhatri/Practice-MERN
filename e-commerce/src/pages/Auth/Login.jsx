import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Login = () => {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const API = "http://localhost:8000/api/users/login";
    
    try {
      setLoading(true);

      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        }, 
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if(!res.ok) {
        return toast.error(data?.message || "Failed to fetch!");
      };

      localStorage.setItem("token", data?.token);
      localStorage.setItem("role", data?.user?.role);
      localStorage.setItem("data", JSON.stringify(data.user));

      toast.success(data?.message || "Logged In succesfully!");
      navigate("/");
    } catch (error) {
      toast.error(error?.message || "Failed to fetch!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <form className="bg-white shadow-lg space-y-5 w-full max-w-md p-6 rounded-2xl" onSubmit={handleSubmit}>
          <p className="text-2xl text-center font-bold">Login Form</p>
          {/* Email */}
          <div className="email space-y-2 flex flex-col">
            <label htmlFor="email" className="font-semibold">
              Email
            </label>
            <input
              type="text"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="p-2 outline-0 bg-gray-50 rounded-xl"
            />
          </div>
          {/* Password */}
          <div className="password space-y-2 flex flex-col">
            <label htmlFor="password" className="font-semibold">
              password
            </label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="p-2 outline-0 bg-gray-50 rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 p-2 rounded-xl! text-white font-semibold hover:bg-blue-700 transition"
          >
            {
              loading ? <p>Loging In...</p> : <p>Login</p>
            }
          </button>
        </form>
      </div>
    </>
  );
};

export default Login;