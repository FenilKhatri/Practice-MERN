import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { CgProfile } from "react-icons/cg";

const Navbar = () => {
  const navigate = useNavigate();

  const activeLinks = ({ isActive }) =>
    `no-underline font-semibold transition-all duration-200 ${
      isActive
        ? "text-emerald-700 border-b-2 border-emerald-700"
        : "text-gray-500 hover:text-emerald-600"
    }`;

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };
  return (
    <>
      <nav className="bg-amber-100/30 backdrop-blur-3xl top-0 sticky">
        <div className="flex items-center justify-between gap-5 shadow-xl p-3">
          {/* Logo */}
          <p className="logo text-2xl font-bold">Logo</p>
          {/* Links */}
          <div className="flex-1">
            <ul>
              <li className="flex gap-6 items-center justify-center">
                {role === "admin" ? (
                  <>
                    <NavLink to="/" className={activeLinks}>
                      Home
                    </NavLink>
                    <NavLink to="/admin" className={activeLinks}>
                      Admin
                    </NavLink>
                    <NavLink to="/products" className={activeLinks}>
                      Products
                    </NavLink>
                    <NavLink to="/cart" className={activeLinks}>
                      Cart
                    </NavLink>
                  </>
                ) : (
                  <>
                    <NavLink to="/" className={activeLinks}>
                      Home
                    </NavLink>

                    <NavLink to="/products" className={activeLinks}>
                      Products
                    </NavLink>

                    <NavLink to="/contact" className={activeLinks}>
                      Contact Us
                    </NavLink>

                    <NavLink to="/about" className={activeLinks}>
                      About Us
                    </NavLink>

                  </>
                )}
              </li>
            </ul>
          </div>
          {/* Auth btns */}
          <div className="flex gap-4 items-center justify-center">
            {token ? (
              <>
              <NavLink to="/profile">
                <CgProfile size={30}/>
              </NavLink>
                <NavLink
                  to="/cart"
                  className="border-2 border-blue-200 text-blue-800 hover:bg-blue-200 py-2 px-3 rounded-xl hover:rounded-3xl transition-all font-semibold inline-block"
                >
                  Cart
                </NavLink>
                <NavLink
                  to="/orders"
                  className="border-2 border-blue-200 text-blue-800 hover:bg-blue-200 py-2 px-3 rounded-xl hover:rounded-3xl transition-all font-semibold inline-block"
                >
                  Orders
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="bg-red-200 text-red-800 hover:bg-red-300 py-2 px-3 rounded-xl! hover:rounded-3xl transition-all"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button>
                  <NavLink
                    to="/login"
                    className="bg-emerald-200 text-emerald-800 hover:bg-emerald-300 py-2 px-3 rounded-xl! hover:rounded-3xl transition-all"
                  >
                    Login
                  </NavLink>
                </button>
                <button>
                  <NavLink
                    to="/register"
                    className="bg-emerald-200 text-emerald-800 hover:bg-emerald-300 py-2 px-3 rounded-xl! hover:rounded-3xl transition-all"
                  >
                    Register
                  </NavLink>
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
