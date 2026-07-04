const express = require('express');
const { body, query } = require('express-validator');
const { createTransaction, getTransactions } = require('../controllers/transactionController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/',
  authMiddleware,
  [
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
    body('type').isIn(['credit', 'debit', 'transfer']).withMessage('Unsupported transaction type'),
  ],
  createTransaction,
);

router.get('/', authMiddleware, [query('type').optional().isIn(['credit', 'debit', 'transfer']).withMessage('Invalid transaction type')], getTransactions);

module.exports = router;
