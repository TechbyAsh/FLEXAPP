// PUT /me/onboarding - persist onboarding answers and mark onboarding as complete.

import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { documentClient, USERS_TABLE_NAME } from '../shared/dynamo.mjs';
import {
  getUserId,
  getUserEmail,
  jsonResponse,
  parseJsonBody,
  withErrorHandling,
} from '../shared/auth.mjs';

// Top-level onboarding fields that map to first-class columns on the user record.
const TOP_LEVEL_FIELDS = new Set([
  'fitnessGoal',
  'experienceLevel',
  'dateOfBirth',
  'heightCm',
  'weightKg',
]);

export const handler = withErrorHandling(async (event) => {
  const userId = getUserId(event);
  const email = getUserEmail(event);
  const body = parseJsonBody(event);

  const now = new Date().toISOString();
  const expressionAttributeNames = {
    '#onboardingComplete': 'onboardingComplete',
    '#onboardingCompletedAt': 'onboardingCompletedAt',
    '#onboarding': 'onboarding',
    '#updatedAt': 'updatedAt',
    '#createdAt': 'createdAt',
  };
  const expressionAttributeValues = {
    ':true': true,
    ':completedAt': now,
    ':onboarding': body?.onboarding ?? body ?? {},
    ':updatedAt': now,
    ':createdAt': now,
  };

  const setExpressions = [
    '#onboardingComplete = :true',
    '#onboardingCompletedAt = :completedAt',
    '#onboarding = :onboarding',
    '#updatedAt = :updatedAt',
    '#createdAt = if_not_exists(#createdAt, :createdAt)',
  ];

  if (email) {
    expressionAttributeNames['#email'] = 'email';
    expressionAttributeValues[':email'] = email;
    setExpressions.push('#email = if_not_exists(#email, :email)');
  }

  for (const field of TOP_LEVEL_FIELDS) {
    const value = body?.[field];
    if (value !== undefined) {
      const nameKey = `#${field}`;
      const valueKey = `:${field}`;
      expressionAttributeNames[nameKey] = field;
      expressionAttributeValues[valueKey] = value;
      setExpressions.push(`${nameKey} = ${valueKey}`);
    }
  }

  const result = await documentClient.send(
    new UpdateCommand({
      TableName: USERS_TABLE_NAME,
      Key: { userId },
      UpdateExpression: `SET ${setExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    }),
  );

  return jsonResponse(200, result.Attributes ?? {
    userId,
    onboardingComplete: true,
    onboardingCompletedAt: now,
  });
});
