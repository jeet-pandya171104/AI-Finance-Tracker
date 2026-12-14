// server/src/utils/jwt.js
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export const signAccessToken = (payload) =>
  jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
    issuer: 'ai-finance-tracker',
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, config.jwt.secret, { issuer: 'ai-finance-tracker' });