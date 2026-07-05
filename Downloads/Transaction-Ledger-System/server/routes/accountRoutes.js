const express = require('express');
const { body, param } = require('express-validator');
const { createAccount, getAccounts, getBalance, deleteAccount } = require('../controllers/accountController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/',
  authMiddleware,
  [
    body('accountNumber').notEmpty().withMessage('Account number is required'),
    body('accountType').notEmpty().withMessage('Account type is required'),
  ],
  createAccount,
);

router.get('/', authMiddleware, getAccounts);
router.get('/:id/balance', authMiddleware, [param('id').isInt().withMessage('Account id must be an integer')], getBalance);
router.delete('/:id', authMiddleware, [param('id').isInt().withMessage('Account id must be an integer')], deleteAccount);

module.exports = router;
