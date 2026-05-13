#!/usr/bin/env node
import 'source-map-support/register';
import { App, Tags } from 'aws-cdk-lib';
import { ApiStack } from '../lib/api-stack';
import { AuthStack } from '../lib/auth-stack';
import { DynamoDbStack } from '../lib/dynamodb-stack';
import { getEnvironmentConfig } from '../config/environments';

const app = new App();
const environmentName = app.node.tryGetContext('environment') ?? 'dev';
const config = getEnvironmentConfig(environmentName);
const env = {
  account: config.account,
  region: config.region,
};

const authStack = new AuthStack(app, `${config.stackNamePrefix}AuthStack`, {
  config,
  env,
  description: `FLEX ${config.environmentName} Cognito authentication resources`,
});

const dynamoDbStack = new DynamoDbStack(app, `${config.stackNamePrefix}DynamoDbStack`, {
  config,
  env,
  description: `FLEX ${config.environmentName} DynamoDB data resources`,
});

const apiStack = new ApiStack(app, `${config.stackNamePrefix}ApiStack`, {
  config,
  env,
  description: `FLEX ${config.environmentName} HTTP API and Lambda handlers`,
  userPool: authStack.userPool,
  userPoolClient: authStack.userPoolClient,
  usersTable: dynamoDbStack.usersTable,
});
apiStack.addDependency(authStack);
apiStack.addDependency(dynamoDbStack);

Tags.of(app).add('Project', 'FLEX');
Tags.of(app).add('Environment', config.environmentName);
Tags.of(app).add('ManagedBy', 'AWS CDK');
Tags.of(authStack).add('Domain', 'Auth');
Tags.of(dynamoDbStack).add('Domain', 'Data');
Tags.of(apiStack).add('Domain', 'Api');
