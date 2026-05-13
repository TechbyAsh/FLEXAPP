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
  apiUrl: string;
  apiId: string;
}

const FLEX_AWS_CONFIG: FlexAwsConfig = {
  region: 'us-east-1',
  userPoolId: 'us-east-1_k1gKAvOrA',
  userPoolClientId: '1muh49rha20avd1b784pl51aki',
  apiUrl: 'https://pbhxtvgr0f.execute-api.us-east-1.amazonaws.com',
  apiId: 'pbhxtvgr0f',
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
