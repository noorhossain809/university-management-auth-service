import jwt, { JwtPayload, Secret } from 'jsonwebtoken';

const createToken = (
  payload: Record<string, unknown>,
  secret: Secret,
  expireTime: string
): string => {
  return jwt.sign(payload, secret, { expiresIn: expireTime });
};

const createForgotPassToken = (
  payload: any,
  secret: Secret,
  expireTime: string
): string => {
  return jwt.sign(payload, secret, {
    expiresIn: expireTime,
    algorithm: 'HS256',
  });
};

const verifyToken = (token: string, secret: Secret): JwtPayload => {
  return jwt.verify(token, secret) as JwtPayload;
};

export const jwtHelpers = {
  createToken,
  verifyToken,
  createForgotPassToken,
};

// import jwt, { JwtPayload, Secret } from 'jsonwebtoken';

// const createToken = (
//   payload: Record<string, unknown>,
//   secret: Secret,
//   expireTime: string
// ): string => {
//   try {
//     return jwt.sign(payload, secret, { expiresIn: expireTime });
//   } catch (error) {
//     console.error('Error creating token:', error);
//     throw new Error('Token creation failed');
//   }
// };

// const createForgotPassToken = (
//   payload: any,
//   secret: Secret,
//   expireTime: string
// ): string => {
//   try {
//     return jwt.sign(payload, secret, { expiresIn: expireTime, algorithm: 'HS256' });
//   } catch (error) {
//     console.error('Error creating forgot password token:', error);
//     throw new Error('Forgot password token creation failed');
//   }
// };

// const verifyToken = (token: string, secret: Secret): JwtPayload => {
//   try {
//     return jwt.verify(token, secret) as JwtPayload;
//   } catch (error) {
//     console.error('Error verifying token:', error);
//     throw new Error('Token verification failed');
//   }
// };

// export const jwtHelpers = {
//   createToken,
//   createForgotPassToken,
//   verifyToken
// };
