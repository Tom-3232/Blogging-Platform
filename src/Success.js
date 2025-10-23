import React from 'react';
import { Link } from 'react-router-dom';

function Success() {
  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>Login Successful!</h1>
      <Link to="/blog">
        <button>Go to Blog</button>
      </Link>
    </div>
  );
}

export default Success;