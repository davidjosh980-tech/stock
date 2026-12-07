import express from 'express';
import { home, add, trade, revenue, logout, deleteProduct, addPage, tradePage, buy, buyPage } from '../controllers/appControllers.js';
import { reg, log } from '../controllers/authControllers.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/reg', reg);
router.get('/log', log);
router.get('/', authMiddleware, home);
router.get('/addPage', addPage);
router.post('/add', add);
router.get('/trade', tradePage);
router.get('/buy', buyPage);
router.patch('/trade', trade);
router.patch('/buy', buy);
router.get('/revenue', revenue);
router.delete('/deleteProduct/:id', deleteProduct);
router.get('/logout', logout);

export default router;