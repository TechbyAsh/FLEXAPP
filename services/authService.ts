import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  signUp as amplifySignUp,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  confirmSignUp as amplifyConfirmSignUp,
  resendSignUpCode as amplifyResendSignUpCode,
  getCurrentUser as amplifyGetCurrentUser,
  fetchAuthSession,
  fetchUserAttributes,
  updateUserAttributes,
} from 'aws-amplify/auth';

export interface FlexAuthUser {
  userId: string;
  email: string;
  name: string;
  emailVerified: boolean;
  attributes: Record<string, string>;
}

export interface RegisterResult {
  userId: string | null;
  isSignUpComplete: boolean;
  nextStep: string;
  email: string;
}

const STORAGE_KEYS = {
  user: 'user',
  userId: 'userId',
  pendingConfirmationEmail: 'pendingConfirmationEmail',
} as const;

function mapAmplifyError(error: unknown, fallback: string): Error {
  const err = error as { name?: string; message?: string };
  if (err?.name === 'UserNotConfirmedException' || err?.name === 'UserNotConfirmedError') {
    return new Error('Your account is not confirmed yet. Please enter the verification code we sent to your email.');
  }
  if (err?.name === 'NotAuthorizedException') {
    return new Error('Invalid email or password. Please try again.');
  }
  if (err?.name === 'UserNotFoundException') {
    return new Error('No account found with that email.');
  }
  if (err?.name === 'UsernameExistsException') {
    return new Error('An account with that email already exists.');
  }
  if (err?.name === 'CodeMismatchException') {
    return new Error('Invalid verification code. Please try again.');
  }
  if (err?.name === 'ExpiredCodeException') {
    return new Error('That verification code has expired. Please request a new one.');
  }
  if (err?.name === 'InvalidPasswordException') {
    return new Error(err.message ?? 'Password does not meet the required policy.');
  }
  if (err?.message) {
    return new Error(err.message);
  }
  return new Error(fallback);
}

async function persistAuthUser(authUser: FlexAuthUser): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(authUser));
  await AsyncStorage.setItem(STORAGE_KEYS.userId, authUser.userId);
}

async function clearAuthStorage(): Promise<void> {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.user,
    STORAGE_KEYS.userId,
    STORAGE_KEYS.pendingConfirmationEmail,
  ]);
}

async function buildAuthUserFromCognito(): Promise<FlexAuthUser | null> {
  try {
    const current = await amplifyGetCurrentUser();
    const attributes = await fetchUserAttributes();
    const userId = attributes.sub ?? current.userId;

    return {
      userId,
      email: attributes.email ?? '',
      name: attributes.name ?? attributes.email ?? '',
      emailVerified: attributes.email_verified === 'true',
      attributes: attributes as Record<string, string>,
    };
  } catch (error) {
    console.warn('No active Cognito session:', error);
    return null;
  }
}

export const registerUser = async (
  email: string,
  password: string,
  name: string,
): Promise<RegisterResult> => {
  try {
    const result = await amplifySignUp({
      username: email,
      password,
      options: {
        userAttributes: {
          email,
          name,
        },
      },
    });

    await AsyncStorage.setItem(STORAGE_KEYS.pendingConfirmationEmail, email);

    return {
      userId: result.userId ?? null,
      isSignUpComplete: result.isSignUpComplete,
      nextStep: result.nextStep?.signUpStep ?? 'CONFIRM_SIGN_UP',
      email,
    };
  } catch (error) {
    console.error('registerUser error:', error);
    throw mapAmplifyError(error, 'Registration failed. Please try again.');
  }
};

export const confirmRegistration = async (
  email: string,
  code: string,
): Promise<{ isSignUpComplete: boolean; nextStep: string }> => {
  try {
    const result = await amplifyConfirmSignUp({
      username: email,
      confirmationCode: code,
    });

    if (result.isSignUpComplete) {
      await AsyncStorage.removeItem(STORAGE_KEYS.pendingConfirmationEmail);
    }

    return {
      isSignUpComplete: result.isSignUpComplete,
      nextStep: result.nextStep?.signUpStep ?? 'DONE',
    };
  } catch (error) {
    console.error('confirmRegistration error:', error);
    throw mapAmplifyError(error, 'Could not confirm account. Please try again.');
  }
};

export const resendConfirmationCode = async (email: string): Promise<void> => {
  try {
    await amplifyResendSignUpCode({ username: email });
  } catch (error) {
    console.error('resendConfirmationCode error:', error);
    throw mapAmplifyError(error, 'Could not resend the verification code.');
  }
};

export const loginUser = async (email: string, password: string): Promise<FlexAuthUser> => {
  try {
    const result = await amplifySignIn({ username: email, password });

    if (!result.isSignedIn) {
      const nextStep = result.nextStep?.signInStep ?? 'UNKNOWN';
      if (nextStep === 'CONFIRM_SIGN_UP') {
        await AsyncStorage.setItem(STORAGE_KEYS.pendingConfirmationEmail, email);
        throw new Error('Your account is not confirmed yet. Please enter the verification code we sent to your email.');
      }
      throw new Error(`Additional sign-in step required: ${nextStep}`);
    }

    const authUser = await buildAuthUserFromCognito();
    if (!authUser) {
      throw new Error('Sign-in succeeded but the user session could not be loaded.');
    }

    await persistAuthUser(authUser);
    return authUser;
  } catch (error) {
    console.error('loginUser error:', error);
    throw mapAmplifyError(error, 'Login failed. Please try again.');
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await amplifySignOut();
  } catch (error) {
    console.warn('Cognito sign-out warning:', error);
  } finally {
    await clearAuthStorage();
  }
};

export const getCurrentUser = async (): Promise<FlexAuthUser | null> => {
  const authUser = await buildAuthUserFromCognito();
  if (authUser) {
    await persistAuthUser(authUser);
    return authUser;
  }

  const cached = await AsyncStorage.getItem(STORAGE_KEYS.user);
  if (cached) {
    try {
      return JSON.parse(cached) as FlexAuthUser;
    } catch (error) {
      console.warn('Failed to parse cached user:', error);
    }
  }
  return null;
};

export const getUserById = async (userId: string): Promise<FlexAuthUser | null> => {
  // TODO: Replace with API Gateway call to GET /users/{userId} when the FLEX
  // API stack is implemented. For now this only returns the locally cached
  // Cognito user when the requested id matches the active session.
  const current = await getCurrentUser();
  if (current && current.userId === userId) {
    return current;
  }
  return null;
};

export const updateUserProfile = async (
  _userId: string,
  newData: Record<string, string | number | boolean | undefined>,
): Promise<FlexAuthUser> => {
  // TODO: Replace with API Gateway call to PUT /users/{userId} once the FLEX
  // API stack is in place. For now we update Cognito custom attributes for
  // values that map to known custom attributes, and leave other fields to be
  // synced once the profile API exists.
  const cognitoMappableAttributes = [
    'name',
    'email',
    'custom:fitnessGoal',
    'custom:experienceLevel',
    'custom:onboardingComplete',
    'custom:dateOfBirth',
    'custom:heightCm',
    'custom:weightKg',
  ];

  const userAttributes: Record<string, string> = {};
  for (const [key, value] of Object.entries(newData)) {
    if (value === undefined || value === null) continue;
    if (cognitoMappableAttributes.includes(key)) {
      userAttributes[key] = String(value);
    }
  }

  if (Object.keys(userAttributes).length > 0) {
    try {
      await updateUserAttributes({ userAttributes });
    } catch (error) {
      console.error('updateUserProfile error:', error);
      throw mapAmplifyError(error, 'Could not update profile.');
    }
  }

  const refreshed = await buildAuthUserFromCognito();
  if (!refreshed) {
    throw new Error('Profile updated but session could not be reloaded.');
  }
  await persistAuthUser(refreshed);
  return refreshed;
};

export const saveOnboardingData = async (
  userId: string,
  onboardingData: Record<string, string | number | boolean | undefined>,
): Promise<FlexAuthUser> => {
  // TODO: Replace with API Gateway call to PUT /users/{userId}/onboarding once
  // the FLEX API stack is in place. For now we set the Cognito custom flag and
  // forward any mappable attributes to updateUserProfile.
  return updateUserProfile(userId, {
    ...onboardingData,
    'custom:onboardingComplete': 'true',
  });
};

export const checkOnboardingStatus = async (_userId: string): Promise<boolean> => {
  // TODO: Replace with API Gateway call to GET /users/{userId}/onboarding once
  // the FLEX API stack is in place. For now we read the custom Cognito flag.
  try {
    const attributes = await fetchUserAttributes();
    return attributes['custom:onboardingComplete'] === 'true';
  } catch (error) {
    console.warn('checkOnboardingStatus error:', error);
    return false;
  }
};

export const getAuthSessionToken = async (): Promise<string | null> => {
  try {
    const session = await fetchAuthSession();
    return session.tokens?.idToken?.toString() ?? null;
  } catch (error) {
    console.warn('getAuthSessionToken error:', error);
    return null;
  }
};

export const getPendingConfirmationEmail = async (): Promise<string | null> => {
  return AsyncStorage.getItem(STORAGE_KEYS.pendingConfirmationEmail);
};