import Navbar from "./components/Navbar";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ProtectedRoutes from "./Routes/ProtectedRoutes";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Register from "./pages/Auth/Register";
import Login from "./pages/Auth/Login";
import Products from "./pages/Products";
import AdminPanel from "./pages/admin/AdminPanel";
import AdminRoutes from "./Routes/AdminRoutes";
import { ToastContainer } from "react-toastify";
import ProductDetails from "./pages/ProductDetails";
import Orders from "./pages/Orders";

const App = () => {
  return (
    <Router>
      <ToastContainer autoClose={1500} />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ✅ Products list */}
        <Route
          path="/products"
          element={
            <ProtectedRoutes>
              <Products />
            </ProtectedRoutes>
          }
        />

        {/* ✅ Product details */}
        <Route
          path="/products/:productId"
          element={
            <ProtectedRoutes>
              <ProductDetails />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoutes>
              <AdminPanel />
            </AdminRoutes>
          }
        />

        <Route path="/orders" element={
          <ProtectedRoutes>
            <Orders />
          </ProtectedRoutes>
        }></Route>
      </Routes>
    </Router>
  );
};

export default App;
