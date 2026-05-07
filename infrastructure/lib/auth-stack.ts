import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { AccountRecovery, BooleanAttribute, NumberAttribute, StringAttribute, UserPool, UserPoolClient, UserPoolClientIdentityProvider, VerificationEmailStyle } from 'aws-cdk-lib/aws-cognito';
import { Construct } from 'constructs';
import { FlexEnvironmentConfig } from '../config/environments';

export interface AuthStackProps extends StackProps {
  readonly config: FlexEnvironmentConfig;
}

export class AuthStack extends Stack {
  readonly userPool: UserPool;
  readonly userPoolClient: UserPoolClient;

  constructor(scope: Construct, id: string, props: AuthStackProps) {
    super(scope, id, props);

    const { config } = props;

    this.userPool = new UserPool(this, 'FlexUserPool', {
      userPoolName: `${config.resourcePrefix}-users`,
      selfSignUpEnabled: true,
      signInAliases: {
        email: true,
      },
      autoVerify: {
        email: true,
      },
      accountRecovery: AccountRecovery.EMAIL_ONLY,
      standardAttributes: {
        email: {
          required: true,
          mutable: true,
        },
        fullname: {
          required: false,
          mutable: true,
        },
      },
      customAttributes: {
        fitnessGoal: new StringAttribute({ minLen: 1, maxLen: 256, mutable: true }),
        experienceLevel: new StringAttribute({ minLen: 1, maxLen: 64, mutable: true }),
        onboardingComplete: new BooleanAttribute({ mutable: true }),
        dateOfBirth: new StringAttribute({ minLen: 1, maxLen: 32, mutable: true }),
        heightCm: new NumberAttribute({ min: 0, max: 300, mutable: true }),
        weightKg: new NumberAttribute({ min: 0, max: 500, mutable: true }),
      },
      passwordPolicy: {
        minLength: 8,
        requireDigits: true,
        requireLowercase: true,
        requireUppercase: true,
        requireSymbols: false,
      },
      userVerification: {
        emailSubject: 'Verify your FLEX account',
        emailBody: 'Your FLEX verification code is {####}',
        emailStyle: VerificationEmailStyle.CODE,
      },
      removalPolicy: config.removalPolicy,
    });

    this.userPoolClient = this.userPool.addClient('FlexMobileAppClient', {
      userPoolClientName: `${config.resourcePrefix}-mobile-client`,
      generateSecret: false,
      supportedIdentityProviders: [UserPoolClientIdentityProvider.COGNITO],
      authFlows: {
        userSrp: true,
      },
      preventUserExistenceErrors: true,
    });

    new CfnOutput(this, 'FlexUserPoolId', {
      value: this.userPool.userPoolId,
      exportName: `${config.stackNamePrefix}UserPoolId`,
    });

    new CfnOutput(this, 'FlexUserPoolArn', {
      value: this.userPool.userPoolArn,
      exportName: `${config.stackNamePrefix}UserPoolArn`,
    });

    new CfnOutput(this, 'FlexUserPoolClientId', {
      value: this.userPoolClient.userPoolClientId,
      exportName: `${config.stackNamePrefix}UserPoolClientId`,
    });
  }
}
