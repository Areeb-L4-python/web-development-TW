import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { toast } from "react-toastify";
import "../styles/Form.css";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    
    if (password.length < 6) {
      setError("Password should be at least 6 characters");
      return;
    }

    try {
      // Firebase function to create user with email and password
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Firebase function to Create user document in Firestore
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: email.split('@')[0], // This is to get default display name from email
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', user.uid), userData);
      
      // Firebase function to Update user profile
      await updateProfile(user, {
        displayName: email.split('@')[0]
      });

      toast.success('Account created successfully!');
      navigate("/");
    } catch (err) {
      setError("Failed to create an account. Please try again.");
    }
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSignup} className="form">
        <h1 className="form__title">Create Account</h1>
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
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form__input"
            required
          />
        </div>
        <button type="submit" className="form__button">
          Sign Up
        </button>
        <p className="form__switch-text">
          Already have an account? <Link to="/login" className="form__switch-link">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
