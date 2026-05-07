import { RemovalPolicy } from 'aws-cdk-lib';

export type FlexEnvironmentName = 'dev' | 'prod';

export interface FlexEnvironmentConfig {
  readonly environmentName: FlexEnvironmentName;
  readonly account?: string;
  readonly region: string;
  readonly resourcePrefix: string;
  readonly removalPolicy: RemovalPolicy;
  readonly stackNamePrefix: string;
}

export const environments: Record<FlexEnvironmentName, FlexEnvironmentConfig> = {
  dev: {
    environmentName: 'dev',
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION ?? 'us-east-1',
    resourcePrefix: 'flex-dev',
    removalPolicy: RemovalPolicy.DESTROY,
    stackNamePrefix: 'FlexDev',
  },
  prod: {
    environmentName: 'prod',
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION ?? 'us-east-1',
    resourcePrefix: 'flex-prod',
    removalPolicy: RemovalPolicy.RETAIN,
    stackNamePrefix: 'FlexProd',
  },
};

export function getEnvironmentConfig(environmentName?: string): FlexEnvironmentConfig {
  const selectedEnvironment = (environmentName ?? 'dev') as FlexEnvironmentName;
  const config = environments[selectedEnvironment];

  if (!config) {
    throw new Error(`Unknown FLEX environment: ${environmentName}. Expected one of: ${Object.keys(environments).join(', ')}`);
  }

  return config;
}
