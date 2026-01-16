import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
 
export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    email: "",
    firstname: "",
    lastname: "",
    password: ""
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
 
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setServerError("");
    
    // Clear specific field error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Password validation
    if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    }

    // Required fields
    const requiredFields = ['firstname', 'lastname'];
    requiredFields.forEach(field => {
      if (!form[field].trim()) {
        newErrors[field] = `${field.charAt(0).toUpperCase() + field.slice(1).replace('_', ' ')} is required`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
 
  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Client-side validation
    if (!validateForm()) {
      return;
    }

    try {
      const data = await authAPI.register(form);
      if (data.status === "success") {
        const fallback = "/profile";
        const redirectTo = location.state?.from || fallback;
        navigate(redirectTo);
      } else {
        setServerError(data.error || "Une erreur est survenue.");
      }
    } catch (error) {
      console.error("Erreur d'inscription :", error);
      setServerError(error.message || "Erreur réseau ou serveur. Veuillez réessayer.");
    }
  };
 
  return (
    <div className="relative w-full h-screen overflow-hidden z-0">
      <video
        className="absolute top-0 left-0 w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      >
        <source
          src="./public/81251897-9885-4808-a853-0772e1b36ef9.mp4.mp4"
          type="video/mp4"
        />
      </video>
 
      <div className="z-10 relative min-h-screen flex items-center justify-center opacity-75">
        <div className="md:flex rounded-lg bg-gray-200">
          <form
            onSubmit={handleRegister}
            className="text-white p-6 shadow-lg max-w-md"
          >
            {serverError && (
              <p className="text-red-600 mb-4 font-medium">{serverError}</p>
            )}
            <input
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${errors.firstname ? 'border-red-500' : ''}`}
              type="text"
              name="firstname"
              placeholder="First name"
              value={form.firstname}
              onChange={handleChange}
              required
            />
            {errors.firstname && <p className="text-red-500 text-xs italic mt-1">{errors.firstname}</p>}
            <br />
            <input
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mt-2 ${errors.lastname ? 'border-red-500' : ''}`}
              type="text"
              name="lastname"
              placeholder="Last name"
              value={form.lastname}
              onChange={handleChange}
              required
            />
            {errors.lastname && <p className="text-red-500 text-xs italic mt-1">{errors.lastname}</p>}
            <br />
            <input
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mt-2 ${errors.email ? 'border-red-500' : ''}`}
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
            {errors.email && <p className="text-red-500 text-xs italic mt-1">{errors.email}</p>}
            <br />
            <input
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mt-2 ${errors.password ? 'border-red-500' : ''}`}
              type="password"
              name="password"
              placeholder="Password (min 6 characters)"
              value={form.password}
              onChange={handleChange}
              required
            />
            {errors.password && <p className="text-red-500 text-xs italic mt-1">{errors.password}</p>}
            <br />
            <div className="flex items-center justify-center">
              <button
                type="submit"
                className="bg-[#1B7895] hover:bg-[#4ca3bd] text-white py-2 px-4 rounded focus:outline-none focus:shadow-outline mt-3"
              >
                S'inscrire
              </button>
            </div>
          </form>
 
          <div className="hidden md:block bg-[#1B7895] text-white p-6 rounded-lg shadow-lg max-w-md text-center">
            <h2 className="text-white text-[20px] md:text-3xl md:mt-12">
              INSCRIPTION
            </h2>
            <p className="md:mt-16 mt-4 text-[14px] md:text-base text-gray ">
              Une envie de regarder nos produits ?
            </p>
            <button className="mt-3 py-1 px-3 rounded bg-gray-200 hover:bg-gray-300">
              <a className="text-[12px] text-black" href="./RegisterPage.jsx">
                Accueil
              </a>
            </button>
            <p className="md:mt-40 mt-4 text-[14px] md:text-base">
              Déjà inscrit ?
            </p>
            <Link to="/login" state={{ from: location.state?.from || "/" }}>
              <button className="mt-3 py-1 px-3 rounded bg-gray-200 hover:bg-gray-300 text-black text-[12px]">
                Connexion
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
 
