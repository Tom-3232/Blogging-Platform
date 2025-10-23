import React from 'react';
import { Link } from 'react-router-dom';

function Welcome() {
  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>Welcome to MiniBlog</h1>
      <Link to="/login">
        <button>Login</button>
      </Link>
      <Link to="/blog" style={{ marginLeft: '10px' }}>
        <button>Go to Blog</button>
      </Link>
    </div>
  );
}

export default Welcome;