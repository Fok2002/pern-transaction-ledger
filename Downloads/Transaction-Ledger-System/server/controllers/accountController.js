const { validationResult } = require('express-validator');
const Account = require('../models/account');

exports.createAccount = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const account = await Account.create({
      userId: req.user.id,
      accountNumber: req.body.accountNumber,
      accountType: req.body.accountType,
      balance: req.body.balance || 0,
    });

    res.status(201).json(account);
  } catch (error) {
    next(error);
  }
};

exports.getAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.findAll({ where: { userId: req.user.id } });
    res.json(accounts);
  } catch (error) {
    next(error);
  }
};

exports.getBalance = async (req, res, next) => {
  try {
    const account = await Account.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    res.json({ accountId: account.id, balance: account.balance });
  } catch (error) {
    next(error);
  }
};
