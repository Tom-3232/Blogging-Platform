import React, { useState } from 'react';

function Products() {
  const [cartCount, setCartCount] = useState(0);

  const validateForm = () => {
    setCartCount(prev => prev + 1);
    alert("Item added to cart successfully!");
    return false;
  };

  return (
    <section id="smartphones">
      <h2>Available Smartphones:</h2>
      <div className="cart-info">
        <p> Items in Cart: <strong>{cartCount}</strong></p>
      </div>

      <div className="margin_space d-flex flex-row justify-content-start align-items-center">
        <div className="smartphone">
          <img src="public/123.jpg" alt="Smartphone" width="10px" height="20px" />
          <h1 className="heading">IPhone 16 Pro max</h1>
          <p className="para">Price: $799</p>
          <button onClick={validateForm} className="button">Add to Cart</button>
        </div>
      </div>
    </section>
  );
}

export default Products;