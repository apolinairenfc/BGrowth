import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState(() => {
    if (location.state?.mode === "register") return "register";
    if (location.pathname === "/register") return "register";
    return "login";
  });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const formatAuthError = (message) => {
    if (!message) return "Une erreur est survenue. Veuillez réessayer.";
    const normalized = message.toLowerCase();
    if (normalized.includes("invalid credentials")) {
      return "Email ou mot de passe incorrect.";
    }
    if (normalized.includes("email and password required")) {
      return "Email et mot de passe requis.";
    }
    return message;
  };

  useEffect(() => {
    if (location.pathname === "/register") {
      setMode("register");
    }
  }, [location.pathname]);

  const handleLoginChange = (e) => {
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleRegisterChange = (e) => {
    setRegisterForm({ ...registerForm, [e.target.name]: e.target.value });
    setError(null);
    if (fieldErrors[e.target.name]) {
      setFieldErrors({ ...fieldErrors, [e.target.name]: "" });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await authAPI.login(loginForm);
      if (data.status === "success") {
        const fallback = "/profile";
        const redirectTo = location.state?.from || fallback;
        navigate(redirectTo);
      } else {
        setError(formatAuthError(data.error) || "Identifiants incorrects.");
      }
    } catch (err) {
      setError(formatAuthError(err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const errors = {};
    if (!registerForm.firstname.trim()) {
      errors.firstname = "Le prenom est obligatoire";
    }
    if (!registerForm.lastname.trim()) {
      errors.lastname = "Le nom est obligatoire";
    }
    if (!registerForm.email.trim()) {
      errors.email = "L'email est obligatoire";
    }
    if (registerForm.password.length < 6) {
      errors.password = "Le mot de passe doit contenir 6 caracteres";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const data = await authAPI.register(registerForm);
      if (data.status === "success") {
        const fallback = "/profile";
        const redirectTo = location.state?.from || fallback;
        navigate(redirectTo);
      } else {
        setError(data.error || "Inscription impossible.");
      }
    } catch (err) {
      setError(err.message || "Une erreur est survenue. Veuillez reessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden z-0">
      {/* Background video */}
      <video
        className="absolute top-0 left-0 w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="/81251897-9885-4808-a853-0772e1b36ef9.mp4" type="video/mp4" />
        Votre navigateur ne supporte pas les vidéos HTML5.
      </video>

      
      <div className="absolute top-0 left-0 w-full h-full bg-black/40 z-0" />

      
      <div className="relative z-10 flex items-center justify-center h-full px-4">
        <div className="md:flex rounded-lg bg-gray-200 shadow-lg">
          
          
          <div className="hidden md:flex flex-col items-center justify-center bg-[#1B7895] text-white p-8 rounded-l-lg max-w-sm text-center">
            <h2 className="text-3xl font-bold mb-4">
              {mode === "login" ? "CONNEXION" : "INSCRIPTION"}
            </h2>
            <p className="text-sm">Une envie de regarder nos produits ?</p>
            <Link to="/" className="mt-4 text-sm underline">
              Retour à l’accueil
            </Link>
            <p className="mt-8 text-sm">
              {mode === "login" ? "Pas encore inscrit ?" : "Deja inscrit ?"}
            </p>
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="mt-2 py-1 px-3 rounded bg-gray-200 hover:bg-gray-300 text-black text-xs"
            >
              {mode === "login" ? "Inscription" : "Connexion"}
            </button>
          </div>

          
          {mode === "login" ? (
            <form onSubmit={handleLogin} className="p-8 w-full max-w-md">
              {error && <p className="text-red-600 mb-4 font-medium">{error}</p>}

              <div className="mb-4">
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  required
                  placeholder="Email"
                  aria-label="Email"
                  className="w-full px-3 py-2 border rounded shadow focus:outline-none focus:ring"
                />
              </div>

              <div className="mb-6">
                <input
                  type="password"
                  name="password"
                  id="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  required
                  placeholder="Mot de passe"
                  aria-label="Mot de passe"
                  className="w-full px-3 py-2 border rounded shadow focus:outline-none focus:ring"
                />
              </div>

              <div className="text-center">
                <button
                  type="submit"
                  disabled={loading}
                  className={`bg-[#1B7895] hover:bg-[#4ca3bd] text-white font-bold py-2 px-6 rounded ${
                    loading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {loading ? "Connexion..." : "Se connecter"}
                </button>
              </div>

              <div className="mt-6 text-center text-sm text-gray-600 md:hidden">
                Pas encore inscrit ?{" "}
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className="text-[#1B7895] font-semibold underline"
                >
                  Inscription
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="p-8 w-full max-w-md">
              {error && <p className="text-red-600 mb-4 font-medium">{error}</p>}

              <div className="mb-3">
                <input
                  type="text"
                  name="firstname"
                  id="firstname"
                  value={registerForm.firstname}
                  onChange={handleRegisterChange}
                  placeholder="Prenom"
                  aria-label="Prenom"
                  className={`w-full px-3 py-2 border rounded shadow focus:outline-none focus:ring ${
                    fieldErrors.firstname ? "border-red-500" : ""
                  }`}
                />
                {fieldErrors.firstname && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.firstname}</p>
                )}
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  name="lastname"
                  id="lastname"
                  value={registerForm.lastname}
                  onChange={handleRegisterChange}
                  placeholder="Nom"
                  aria-label="Nom"
                  className={`w-full px-3 py-2 border rounded shadow focus:outline-none focus:ring ${
                    fieldErrors.lastname ? "border-red-500" : ""
                  }`}
                />
                {fieldErrors.lastname && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.lastname}</p>
                )}
              </div>

              <div className="mb-3">
                <input
                  type="email"
                  name="email"
                  id="register-email"
                  value={registerForm.email}
                  onChange={handleRegisterChange}
                  placeholder="Email"
                  aria-label="Email"
                  className={`w-full px-3 py-2 border rounded shadow focus:outline-none focus:ring ${
                    fieldErrors.email ? "border-red-500" : ""
                  }`}
                />
                {fieldErrors.email && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div className="mb-6">
                <input
                  type="password"
                  name="password"
                  id="register-password"
                  value={registerForm.password}
                  onChange={handleRegisterChange}
                  placeholder="Mot de passe"
                  aria-label="Mot de passe"
                  className={`w-full px-3 py-2 border rounded shadow focus:outline-none focus:ring ${
                    fieldErrors.password ? "border-red-500" : ""
                  }`}
                />
                {fieldErrors.password && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.password}</p>
                )}
              </div>

              <div className="text-center">
                <button
                  type="submit"
                  disabled={loading}
                  className={`bg-[#1B7895] hover:bg-[#4ca3bd] text-white font-bold py-2 px-6 rounded ${
                    loading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {loading ? "Inscription..." : "Creer mon compte"}
                </button>
              </div>

              <div className="mt-6 text-center text-sm text-gray-600 md:hidden">
                Deja inscrit ?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-[#1B7895] font-semibold underline"
                >
                  Connexion
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
