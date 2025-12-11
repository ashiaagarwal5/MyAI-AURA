import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { LearningEngine } from '../services/ml/LearningEngine';

const router = express.Router();
const learningEngine = new LearningEngine();

// Record feedback for ML learning
router.post('/feedback', authenticate, async (req: AuthRequest, res) => {
  try {
    const { scheduleItemId, itemType, worked, rating, comment } = req.body;

    await learningEngine.recordFeedback(
      req.userId!,
      scheduleItemId,
      itemType,
      worked,
      rating,
      comment
    );

    res.json({ success: true });
  } catch (error) {
    console.error('ML feedback error:', error);
    res.status(500).json({ error: 'Failed to record feedback' });
  }
});

// Get learned preferences
router.get('/preferences', authenticate, async (req: AuthRequest, res) => {
  try {
    const preferences = await learningEngine.learnPreferences(req.userId!);
    res.json(preferences);
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ error: 'Failed to get preferences' });
  }
});

// Get recommendations for item type
router.get('/recommendations/:itemType', authenticate, async (req: AuthRequest, res) => {
  try {
    const { itemType } = req.params;
    const recommendations = await learningEngine.getRecommendations(req.userId!, itemType);
    res.json(recommendations);
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

export default router;

