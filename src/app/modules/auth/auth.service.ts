import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiError';
import { User } from '../user/user.model';
import {
  IChangePassword,
  ILoginUser,
  ILoginUserResponse,
  IRefreshResponseToken,
} from './auth.interface';
import jwt, { JwtPayload, Secret } from 'jsonwebtoken';
import { jwtHelpers } from '../../../helper/jwtHelpers';
import config from '../../../config';
import bcrypt from 'bcrypt';
import { ENUM_USER_ROLE } from '../../../enums/user';
import { Admin } from '../admin/admin.model';
import { Faculty } from '../faculty/faculty.model';
import { Student } from '../student/student.model';
import { sendEmail } from './sendResetMail';

const loginUser = async (payload: ILoginUser): Promise<ILoginUserResponse> => {
  const { id, password } = payload;

  // check user exist
  // const user = new User();
  // const isExistUser = await user.isExistUser(id);

  const isExistUser = await User.isExistUser(id);

  if (!isExistUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'User does not exist');
  }

  // password match
  if (
    isExistUser.password &&
    !(await User.isPasswordMatched(password, isExistUser.password))
  ) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'Password does not match');
  }

  // create access token && refresh token
  const { id: userId, role, needsPasswordChange } = isExistUser;
  const accessToken = jwtHelpers.createToken(
    { userId, role },
    config.jwt.secret as Secret,
    config.jwt.expires_in as string
  );

  const refreshToken = jwtHelpers.createToken(
    { userId, role },
    config.jwt.refresh_secret as Secret,
    config.jwt.refresh_secret_in as string
  );

  return {
    accessToken,
    refreshToken,
    needsPasswordChange,
  };
};

const refreshToken = async (token: string): Promise<IRefreshResponseToken> => {
  // invalid token - synchronous
  let verifiedToken = null;
  try {
    verifiedToken = jwtHelpers.verifyToken(
      token,
      config.jwt.refresh_secret as Secret
    );
    console.log(verifiedToken);
  } catch (err) {
    // err
    throw new ApiError(StatusCodes.FORBIDDEN, 'Invalid Refresh Token');
  }
  const { userId, role } = verifiedToken;
  console.log('verified token', verifiedToken);
  // checking deleted user refresh token
  const isExistUser = await User.isExistUser(userId);
  if (!isExistUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'User does not exist');
  }

  // Generate new token
  const newAccessToken = jwtHelpers.createToken(
    { id: isExistUser.id, role: isExistUser.role },
    config.jwt.secret as Secret,
    config.jwt.expires_in as string
  );
  return {
    accessToken: newAccessToken,
  };
};

const changePassword = async (
  user: JwtPayload | null,
  payload: IChangePassword
) => {
  const { oldPassword, newPassword } = payload;

  // // checking exist user
  // const isExistUser = await User.isExistUser(user?.userId);
  // console.log('isuser', isExistUser);

  // alternative way
  const isExistUser = await User.findOne({ id: user?.userId }).select(
    '+password'
  );

  if (!isExistUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'User does not exist');
  }

  // checking old password
  if (
    isExistUser.password &&
    !(await User.isPasswordMatched(oldPassword, isExistUser.password))
  ) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'Old Password is incorrect');
  }

  //  // hash password before saving
  //   const newHashPassword = await bcrypt.hash(
  //     newPassword,
  //     Number(config.default_salt_rounds)
  //   );

  //   const updatedData = {
  //     password: newHashPassword,
  //     needsPasswordChange: false,
  //     passwordChangeAt: new Date(),
  //   };

  //   // updated password
  //   await User.findOneAndUpdate({ id: user?.userId }, updatedData);

  // alternative way
  isExistUser.password = newPassword;
  isExistUser.needsPasswordChange = false;

  // updating using save()
  isExistUser.save();
};

const forgotPass = async (payload: { id: string }) => {
  const user = await User.findOne({ id: payload.id }, { id: 1, role: 1 });
  if (!user) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'User does not exist!!!');
  }

  let profile = null;
  if (user.role === ENUM_USER_ROLE.ADMIN) {
    profile = await Admin.findOne({ id: user.id });
  } else if (user.role === ENUM_USER_ROLE.FACULTY) {
    profile = await Faculty.findOne({ id: user.id });
  } else if (user.role === ENUM_USER_ROLE.STUDENT) {
    profile = await Student.findOne({ id: user.id });
  }

  if (!profile) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Profile not found');
  }
  if (!profile.email) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Email not found');
  }

  const passResetToken = await jwtHelpers.createForgotPassToken(
    { id: user.id },
    config.jwt.secret as string,
    '50m'
  );

  const resetLink: string =
    config.reset_link + `id=${user.id}&token=${passResetToken}`;

  sendEmail(
    profile.email,
    `
  <div>
  <p>Hi, ${profile.name.firstName} ${profile.name.lastName}</p>
  <p>Your password reset link: <a href=${resetLink}>Click here</a></p>
  <p>Thank you</p>
  </div>
 `
  );
  return passResetToken;
};

const resetPassword = async (
  payload: { id: string; newPassword: string },
  token: string
) => {
  const { id, newPassword } = payload;
  const user = await User.findOne({ id: id }, { id: 1 });

  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'User does not exist!');
  }

  const isVerified = await jwtHelpers.verifyToken(
    token,
    config.jwt.secret as string
  );
  if (!isVerified) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'Token verification failed!');
  }

  const password = await bcrypt.hash(
    newPassword,
    Number(config.default_salt_rounds)
  );

  await User.updateOne({ id }, { password });
};

export const AuthService = {
  loginUser,
  refreshToken,
  changePassword,
  forgotPass,
  resetPassword,
};
