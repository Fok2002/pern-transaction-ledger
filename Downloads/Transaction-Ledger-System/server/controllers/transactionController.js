const { validationResult } = require('express-validator');
const sequelize = require('../config/db');
const Account = require('../models/account');
const Transaction = require('../models/transaction');

exports.createTransaction = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fromAccountId, toAccountId, amount, type, reference } = req.body;

    if (type === 'transfer' && (!fromAccountId || !toAccountId)) {
      return res.status(400).json({ message: 'Transfer requires source and destination accounts' });
    }

    const transaction = await sequelize.transaction(async (dbTx) => {
      const sourceAccount = await Account.findOne({ where: { id: fromAccountId, userId: req.user.id }, transaction: dbTx });
      const destinationAccount = toAccountId ? await Account.findByPk(toAccountId, { transaction: dbTx }) : null;

      if (type === 'transfer') {
        if (!sourceAccount || !destinationAccount) {
          throw Object.assign(new Error('One or more accounts were not found'), { statusCode: 404 });
        }

        if (Number(sourceAccount.balance) < Number(amount)) {
          throw Object.assign(new Error('Insufficient funds'), { statusCode: 400 });
        }

        const sourceBalance = Number(sourceAccount.balance) - Number(amount);
        const destinationBalance = Number(destinationAccount.balance) + Number(amount);

        await sourceAccount.update({ balance: sourceBalance }, { transaction: dbTx });
        await destinationAccount.update({ balance: destinationBalance }, { transaction: dbTx });

        return Transaction.create({
          fromAccountId,
          toAccountId,
          amount,
          type,
          status: 'completed',
          reference,
        }, { transaction: dbTx });
      }

      if (type === 'debit') {
        if (!sourceAccount) {
          throw Object.assign(new Error('Account not found'), { statusCode: 404 });
        }

        if (Number(sourceAccount.balance) < Number(amount)) {
          throw Object.assign(new Error('Insufficient funds'), { statusCode: 400 });
        }

        await sourceAccount.update({ balance: Number(sourceAccount.balance) - Number(amount) }, { transaction: dbTx });
        return Transaction.create({ fromAccountId, amount, type, status: 'completed', reference }, { transaction: dbTx });
      }

      if (type === 'credit') {
        if (!sourceAccount) {
          throw Object.assign(new Error('Account not found'), { statusCode: 404 });
        }

        await sourceAccount.update({ balance: Number(sourceAccount.balance) + Number(amount) }, { transaction: dbTx });
        return Transaction.create({ fromAccountId, amount, type, status: 'completed', reference }, { transaction: dbTx });
      }

      throw Object.assign(new Error('Unsupported transaction type'), { statusCode: 400 });
    });

    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
};

exports.getTransactions = async (req, res, next) => {
  try {
    const { type, accountId, startDate, endDate } = req.query;
    const where = {};

    if (type) where.type = type;
    if (accountId) {
      where[sequelize.Sequelize.Op.or] = [{ fromAccountId: accountId }, { toAccountId: accountId }];
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[sequelize.Sequelize.Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[sequelize.Sequelize.Op.lte] = new Date(endDate);
    }

    const transactions = await Transaction.findAll({
      where,
      include: [
        { model: Account, as: 'fromAccount', attributes: ['id', 'accountNumber', 'accountType'] },
        { model: Account, as: 'toAccount', attributes: ['id', 'accountNumber', 'accountType'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(transactions);
  } catch (error) {
    next(error);
  }
};
