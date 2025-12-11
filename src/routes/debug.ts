// Debug routes for troubleshooting (remove in production)
import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Check JWT configuration
router.get('/jwt-config', (req, res) => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  
  res.json({
    hasSecret: !!secret,
    secretLength: secret?.length || 0,
    expiresIn,
    // Don't expose the actual secret, just confirm it exists
    secretPreview: secret ? `${secret.substring(0, 4)}...${secret.substring(secret.length - 4)}` : 'NOT SET',
  });
});

// Test token generation
router.post('/test-token', (req, res) => {
  try {
    const { userId } = req.body;
    const secret = process.env.JWT_SECRET;
    
    if (!secret) {
      return res.status(500).json({ error: 'JWT_SECRET not configured' });
    }
    
    if (!userId) {
      return res.status(400).json({ error: 'userId required' });
    }
    
    const token = jwt.sign(
      { userId },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    
    res.json({ token, userId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Verify token
router.post('/verify-token', (req, res) => {
  try {
    const { token } = req.body;
    const secret = process.env.JWT_SECRET;
    
    if (!secret) {
      return res.status(500).json({ error: 'JWT_SECRET not configured' });
    }
    
    if (!token) {
      return res.status(400).json({ error: 'Token required' });
    }
    
    const decoded = jwt.verify(token, secret);
    res.json({ valid: true, decoded });
  } catch (error: any) {
    res.json({ 
      valid: false, 
      error: error.name,
      message: error.message 
    });
  }
});

export default router;

