import * as path from 'path';
import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib';
import {
  CorsHttpMethod,
  HttpApi,
  HttpMethod,
} from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import { Table } from 'aws-cdk-lib/aws-dynamodb';
import { UserPool, UserPoolClient } from 'aws-cdk-lib/aws-cognito';
import { Code, Function as LambdaFunction, Runtime } from 'aws-cdk-lib/aws-lambda';
import { LogGroup, RetentionDays } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import { FlexEnvironmentConfig } from '../config/environments';

export interface ApiStackProps extends StackProps {
  readonly config: FlexEnvironmentConfig;
  readonly userPool: UserPool;
  readonly userPoolClient: UserPoolClient;
  readonly usersTable: Table;
}

/**
 * FLEX HTTP API + Lambda stack.
 *
 * Exposes a JWT-authorized HTTP API (API Gateway v2) backed by Lambda functions
 * that read and write the flex-users DynamoDB table. Scope is intentionally
 * limited to user profile and onboarding endpoints; other domains will be added
 * in subsequent phases.
 */
export class ApiStack extends Stack {
  readonly httpApi: HttpApi;

  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    const { config, userPool, userPoolClient, usersTable } = props;
    const lambdaAssetPath = path.join(__dirname, '..', 'lambda');

    // ---- Authorizer ----------------------------------------------------------
    const jwtAuthorizer = new HttpJwtAuthorizer(
      'FlexJwtAuthorizer',
      `https://cognito-idp.${this.region}.amazonaws.com/${userPool.userPoolId}`,
      {
        authorizerName: `${config.resourcePrefix}-jwt-authorizer`,
        identitySource: ['$request.header.Authorization'],
        jwtAudience: [userPoolClient.userPoolClientId],
      },
    );

    // ---- HTTP API ------------------------------------------------------------
    this.httpApi = new HttpApi(this, 'FlexHttpApi', {
      apiName: `${config.resourcePrefix}-api`,
      description: `FLEX ${config.environmentName} HTTP API for profile and onboarding`,
      corsPreflight: {
        allowHeaders: ['Authorization', 'Content-Type'],
        allowMethods: [
          CorsHttpMethod.GET,
          CorsHttpMethod.PUT,
          CorsHttpMethod.OPTIONS,
        ],
        allowOrigins: ['*'],
        maxAge: Duration.days(1),
      },
    });

    // ---- Lambda factory ------------------------------------------------------
    const createHandler = (
      logicalId: string,
      handlerPath: string,
      description: string,
    ): LambdaFunction => {
      const logGroup = new LogGroup(this, `${logicalId}LogGroup`, {
        logGroupName: `/aws/lambda/${config.resourcePrefix}-${logicalId.toLowerCase()}`,
        retention: RetentionDays.ONE_MONTH,
        removalPolicy: config.removalPolicy,
      });
      const fn = new LambdaFunction(this, logicalId, {
        functionName: `${config.resourcePrefix}-${logicalId.toLowerCase()}`,
        runtime: Runtime.NODEJS_20_X,
        handler: handlerPath,
        code: Code.fromAsset(lambdaAssetPath),
        timeout: Duration.seconds(10),
        memorySize: 256,
        description,
        environment: {
          USERS_TABLE_NAME: usersTable.tableName,
          USER_POOL_ID: userPool.userPoolId,
          NODE_OPTIONS: '--enable-source-maps',
        },
        logGroup,
      });
      return fn;
    };

    // ---- Handlers ------------------------------------------------------------
    const profileGetFn = createHandler(
      'ProfileGetFn',
      'profile/get.handler',
      'GET /me - return the current user profile',
    );
    const profileUpdateFn = createHandler(
      'ProfileUpdateFn',
      'profile/update.handler',
      'PUT /me - update the current user profile',
    );
    const onboardingGetFn = createHandler(
      'OnboardingGetFn',
      'onboarding/get.handler',
      'GET /me/onboarding - return onboarding status',
    );
    const onboardingCompleteFn = createHandler(
      'OnboardingCompleteFn',
      'onboarding/complete.handler',
      'PUT /me/onboarding - persist onboarding answers and mark complete',
    );

    // ---- Least-privilege table access ---------------------------------------
    usersTable.grantReadData(profileGetFn);
    usersTable.grantReadData(onboardingGetFn);
    usersTable.grantReadWriteData(profileUpdateFn);
    usersTable.grantReadWriteData(onboardingCompleteFn);

    // ---- Routes --------------------------------------------------------------
    this.httpApi.addRoutes({
      path: '/me',
      methods: [HttpMethod.GET],
      authorizer: jwtAuthorizer,
      integration: new HttpLambdaIntegration('ProfileGetIntegration', profileGetFn),
    });

    this.httpApi.addRoutes({
      path: '/me',
      methods: [HttpMethod.PUT],
      authorizer: jwtAuthorizer,
      integration: new HttpLambdaIntegration(
        'ProfileUpdateIntegration',
        profileUpdateFn,
      ),
    });

    this.httpApi.addRoutes({
      path: '/me/onboarding',
      methods: [HttpMethod.GET],
      authorizer: jwtAuthorizer,
      integration: new HttpLambdaIntegration(
        'OnboardingGetIntegration',
        onboardingGetFn,
      ),
    });

    this.httpApi.addRoutes({
      path: '/me/onboarding',
      methods: [HttpMethod.PUT],
      authorizer: jwtAuthorizer,
      integration: new HttpLambdaIntegration(
        'OnboardingCompleteIntegration',
        onboardingCompleteFn,
      ),
    });

    // ---- Outputs -------------------------------------------------------------
    new CfnOutput(this, 'FlexApiUrl', {
      value: this.httpApi.apiEndpoint,
      description: 'Base URL of the FLEX HTTP API',
      exportName: `${config.stackNamePrefix}ApiUrl`,
    });

    new CfnOutput(this, 'FlexApiId', {
      value: this.httpApi.apiId,
      exportName: `${config.stackNamePrefix}ApiId`,
    });

    new CfnOutput(this, 'FlexApiRoutes', {
      value: [
        'GET /me',
        'PUT /me',
        'GET /me/onboarding',
        'PUT /me/onboarding',
      ].join(','),
      description: 'Routes exposed by the FLEX HTTP API',
      exportName: `${config.stackNamePrefix}ApiRoutes`,
    });
  }
}
