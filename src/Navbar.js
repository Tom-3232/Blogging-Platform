import React from 'react';
import { Link } from 'react-router-dom';
import "./App.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-logo">MiniBlog</div>
      <ul className="navbar-links">
        <li><Link to="/">Welcome</Link></li>
        <li><Link to="/login">Login</Link></li>
        <li><Link to="/signup">Signup</Link></li>
        <li><Link to="/blog">Blog</Link></li>

      </ul>
    </nav>
  );
}

export default Navbar;
