import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { products, vendors } from './data/products.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Multi-vendor market API ready' });
});

app.get('/api/products', (req, res) => {
  const vendor = req.query.vendor;
  const filteredProducts = vendor
    ? products.filter((product) => product.vendor === vendor)
    : products;

  res.json(filteredProducts);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find((item) => item.id === req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
});

app.get('/api/vendors', (_req, res) => {
  res.json(vendors);
});

app.post('/api/orders', (req, res) => {
  const { items, customerName } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ message: 'Cart is empty' });
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  res.status(201).json({
    message: `Order placed successfully for ${customerName || 'a valued customer'}.`,
    total: total.toFixed(2),
    items,
  });
});

app.listen(port, () => {
  console.log(`Backend running on port ${port}`);
});
