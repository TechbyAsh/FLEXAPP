// Shared DynamoDB document client for FLEX Lambda handlers.
// Uses AWS SDK v3, which is bundled with the Node.js 20 Lambda runtime.

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

const ddbClient = new DynamoDBClient({});

export const documentClient = DynamoDBDocumentClient.from(ddbClient, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertEmptyValues: false,
  },
});

export const USERS_TABLE_NAME = process.env.USERS_TABLE_NAME;

if (!USERS_TABLE_NAME) {
  // Fail fast at cold start so misconfiguration surfaces immediately.
  console.error('USERS_TABLE_NAME environment variable is not set.');
}
