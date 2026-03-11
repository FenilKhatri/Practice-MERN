import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Register = () => {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const API = "http://localhost:8000/api/users/register";
    
    try {
      setLoading(true);

      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        }, 
        body: JSON.stringify({ name, email, password, phone }),
      });

      const data = await res.json();
      if(!res.ok) {
        return toast.error(data?.message || "Failed to fetch!");
      };

      localStorage.setItem("token", data.token);
      toast.success(data?.message || "Logged In succesfully!");
      navigate("/login");
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <form className="bg-white shadow-lg space-y-5 w-full max-w-md p-6 rounded-2xl" onSubmit={handleSubmit}>
          <p className="text-2xl text-center font-bold">Registration Form</p>
          {/* Name */}
          <div className="name space-y-2 flex flex-col">
            <label htmlFor="name" className="font-semibold">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="p-2 outline-0 bg-gray-50 rounded-xl"
            />
          </div>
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
          {/* Phone */}
          <div className="phone space-y-2 flex flex-col">
            <label htmlFor="phone" className="font-semibold">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone"
              className="p-2 outline-0 bg-gray-50 rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 p-2 rounded-xl! text-white font-semibold hover:bg-blue-700 transition"
          >
            {
              loading ? <p>Registering...</p> : <p>Register</p>
            }
          </button>
        </form>
      </div>
    </>
  );
};

export default Register;