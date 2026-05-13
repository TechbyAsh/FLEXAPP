# FLEX Infrastructure

This directory contains the AWS CDK TypeScript project for the FLEX serverless backend foundation.

## What this deploys

- **Auth stack**: Amazon Cognito User Pool and mobile app client for email/password authentication.
- **DynamoDB stack**: User, habit, nutrition, journal, and workout tables for the FLEX data domains.
- **API stack**: HTTP API (API Gateway v2) with a Cognito JWT authorizer and Lambda handlers for `GET /me`, `PUT /me`, `GET /me/onboarding`, and `PUT /me/onboarding`. Lambda source lives under `lambda/`.
- **Environment config**: Explicit `dev` and `prod` configuration in `config/environments.ts`.

## Prerequisites

- Node.js installed locally.
- AWS CLI configured with credentials for the target AWS account.
- AWS CDK bootstrapped in the target account and region.

## Install dependencies

```bash
npm install
```

## Select an environment

The CDK app defaults to `dev`. You can select an environment with CDK context:

```bash
--context environment=dev
--context environment=prod
```

Update `config/environments.ts` if you want to hardcode specific AWS account IDs or regions instead of using `CDK_DEFAULT_ACCOUNT` and `CDK_DEFAULT_REGION`.

## Bootstrap

Run this once per AWS account and region:

```bash
npx cdk bootstrap aws://ACCOUNT_ID/REGION --context environment=dev
```

Example:

```bash
npx cdk bootstrap aws://123456789012/us-east-1 --context environment=dev
```

## Synthesize CloudFormation

```bash
npm run synth -- --context environment=dev
```

## Deploy

Deploy all dev stacks:

```bash
npm run deploy:dev
```

Deploy all prod stacks:

```bash
npm run deploy:prod
```

## Useful outputs

The stacks export values needed by future API Gateway and Lambda stacks:

- Cognito User Pool ID
- Cognito User Pool ARN
- Cognito User Pool Client ID
- DynamoDB table names
- DynamoDB table ARNs
- HTTP API base URL (`FlexApiUrl`) and API ID (`FlexApiId`)
- Routes summary (`FlexApiRoutes`)

## Notes

- Development tables use `RemovalPolicy.DESTROY` so they can be cleaned up easily.
- Production tables use `RemovalPolicy.RETAIN` to protect data from accidental deletion.
- All DynamoDB tables use on-demand billing and point-in-time recovery.
- TTL is configured where future cleanup may be useful; only items with an `expiresAt` attribute will expire.
