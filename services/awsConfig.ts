import { Amplify } from 'aws-amplify';

// TODO: Replace these placeholder values with the deployed CDK outputs from the
// FlexDevAuthStack (and FlexProdAuthStack when ready). After running
// `npm run deploy:dev` inside `infrastructure/`, copy the values from the
// CloudFormation outputs:
//   - FlexUserPoolId       -> userPoolId
//   - FlexUserPoolClientId -> userPoolClientId
// The region should match the region used by the CDK deployment.
//
// For local-only development without AWS, leave these values as the placeholders
// below and Amplify Auth calls will fail fast with a clear configuration error.

export interface FlexAwsConfig {
  region: string;
  userPoolId: string;
  userPoolClientId: string;
}

const FLEX_AWS_CONFIG: FlexAwsConfig = {
  region: 'us-east-1',
  userPoolId: 'REPLACE_WITH_COGNITO_USER_POOL_ID',
  userPoolClientId: 'REPLACE_WITH_COGNITO_USER_POOL_CLIENT_ID',
};

let isConfigured = false;

export function configureAmplify(): void {
  if (isConfigured) {
    return;
  }

  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: FLEX_AWS_CONFIG.userPoolId,
        userPoolClientId: FLEX_AWS_CONFIG.userPoolClientId,
        signUpVerificationMethod: 'code',
        loginWith: {
          email: true,
        },
      },
    },
  });

  isConfigured = true;
}

export function getFlexAwsConfig(): FlexAwsConfig {
  return FLEX_AWS_CONFIG;
}

export function isAwsConfigured(): boolean {
  return (
    FLEX_AWS_CONFIG.userPoolId !== 'REPLACE_WITH_COGNITO_USER_POOL_ID' &&
    FLEX_AWS_CONFIG.userPoolClientId !== 'REPLACE_WITH_COGNITO_USER_POOL_CLIENT_ID'
  );
}
