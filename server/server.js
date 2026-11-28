import express from 'express';
import cors from 'cors';
import { calculateHealthScore, SCORING_VERSION } from './scoringEngine.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory cache for recent products
const productCache = new Map();

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SNAPSNACK Health Intelligence API',
    scoringEngineVersion: SCORING_VERSION,
    timestamp: new Date().toISOString(),
  });
});

// Real Open Food Facts Barcode Lookup
app.get('/api/product/:barcode', async (req, res) => {
  const { barcode } = req.params;
  const cleanBarcode = barcode.trim().replace(/[^0-9]/g, '');

  if (!cleanBarcode) {
    return res.status(400).json({ error: 'Invalid barcode parameter' });
  }

  // Check cache
  if (productCache.has(cleanBarcode)) {
    return res.json({
      source: 'cache',
      product: productCache.get(cleanBarcode),
    });
  }

  try {
    const offUrl = `https://world.openfoodfacts.org/api/v2/product/${cleanBarcode}.json`;
    const response = await fetch(offUrl, {
      headers: {
        'User-Agent': 'SnapSnackHealthApp/1.0 (contact@snapsnack.app)',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Open Food Facts API error' });
    }

    const data = await response.json();
    if (data.status === 1 && data.product) {
      productCache.set(cleanBarcode, data.product);
      return res.json({
        source: 'open_food_facts',
        product: data.product,
      });
    } else {
      return res.status(404).json({
        error: 'Product not found in Open Food Facts database',
        barcode: cleanBarcode,
      });
    }
  } catch (error) {
    console.error('Server OFF fetch error:', error);
    return res.status(500).json({ error: 'Failed to retrieve product data' });
  }
});

// Deterministic Scoring Endpoint
app.post('/api/score', (req, res) => {
  const { product, user } = req.body;
  if (!product) {
    return res.status(400).json({ error: 'Product payload required' });
  }

  const scoreResult = calculateHealthScore(product, user);
  res.json({ scoreResult });
});

app.listen(PORT, () => {
  console.log(`[SNAPSNACK Server] Running on http://localhost:${PORT}`);
});
