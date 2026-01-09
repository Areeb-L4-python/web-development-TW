import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import "../styles/Form.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/");
    } catch (err) {
      setError("Failed to log in. Please check your credentials.");
    }
  };

  return (
    <div className="form-container">
      <form onSubmit={handleLogin} className="form">
        <h1 className="form__title">Login</h1>
        {error && <p className="form__error">{error}</p>}
        <div className="form__group">
          <label htmlFor="email" className="form__label">Email</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form__input"
            required
          />
        </div>
        <div className="form__group">
          <label htmlFor="password" className="form__label">Password</label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form__input"
            required
          />
        </div>
        <button type="submit" className="form__button">
          Login
        </button>
        <p className="form__switch-text">
          Don't have an account? <Link to="/signup" className="form__switch-link">Sign Up</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
