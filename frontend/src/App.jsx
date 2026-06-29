import { useEffect, useState } from 'react';

function App() {
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState('All');
  const [cart, setCart] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then(setProducts);

    fetch('/api/vendors')
      .then((res) => res.json())
      .then(setVendors);
  }, []);

  const filteredProducts = selectedVendor === 'All'
    ? products
    : products.filter((product) => product.vendor === selectedVendor);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setMessage(`${product.title} added to cart`);
  };

  const handleCheckout = async () => {
    if (!cart.length) {
      setMessage('Your cart is empty');
      return;
    }

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cart, customerName: 'Intern User' }),
    });

    const data = await response.json();
    setMessage(data.message || 'Order placed');
    setCart([]);
  };

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Multi-Vendor Marketplace</p>
          <h1>Discover products from trusted vendors in one place.</h1>
          <p>Perfect for a full-stack internship project with product browsing, vendor filtering, and checkout.</p>
        </div>
      </header>

      <section className="controls">
        <div>
          <label htmlFor="vendor">Filter by vendor</label>
          <select id="vendor" value={selectedVendor} onChange={(e) => setSelectedVendor(e.target.value)}>
            <option value="All">All vendors</option>
            {vendors.map((vendor) => (
              <option key={vendor.name} value={vendor.name}>
                {vendor.name}
              </option>
            ))}
          </select>
        </div>
        <div className="cart-summary">
          <strong>{cart.length}</strong> items in cart
          <button onClick={handleCheckout}>Checkout</button>
        </div>
      </section>

      {message && <div className="message">{message}</div>}

      <section className="product-grid">
        {filteredProducts.map((product) => (
          <article className="card" key={product.id}>
            <img src={product.image} alt={product.title} />
            <div className="card-body">
              <p className="vendor">{product.vendor}</p>
              <h3>{product.title}</h3>
              <p>{product.description}</p>
              <div className="meta">
                <span>${product.price}</span>
                <span>⭐ {product.rating}</span>
              </div>
              <button onClick={() => addToCart(product)}>Add to cart</button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export default App;
