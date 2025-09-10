import express, { Request, Response, NextFunction } from 'express';
import webhookHandler from './webhook';
import live from './liveblock';

const router = express.Router();

// Home Route
router.get('/', (req: Request, res: Response) => {
  res.send('Hello from the Node.js backend! Vansh here, how’s that? What are you doing?');
});

// Webhook Route
router.post('/api/webhooks', (req: Request, res: Response, next: NextFunction) => {
  webhookHandler(req, res).catch(next);
});
export default router;
