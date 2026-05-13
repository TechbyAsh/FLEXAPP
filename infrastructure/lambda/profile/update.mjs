// PUT /me - update the current user's profile in the flex-users DynamoDB table.

import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { documentClient, USERS_TABLE_NAME } from '../shared/dynamo.mjs';
import {
  getUserId,
  getUserEmail,
  jsonResponse,
  errorResponse,
  parseJsonBody,
  withErrorHandling,
} from '../shared/auth.mjs';

// Whitelist of profile fields the client is allowed to write through this endpoint.
// Anything outside this list is silently dropped. Onboarding status is updated
// through the dedicated /me/onboarding endpoint.
const ALLOWED_FIELDS = new Set([
  'name',
  'displayName',
  'fitnessGoal',
  'experienceLevel',
  'dateOfBirth',
  'heightCm',
  'weightKg',
  'preferredUnits',
  'avatarUrl',
  'bio',
]);

export const handler = withErrorHandling(async (event) => {
  const userId = getUserId(event);
  const email = getUserEmail(event);
  const body = parseJsonBody(event);

  const updates = {};
  for (const [key, value] of Object.entries(body ?? {})) {
    if (ALLOWED_FIELDS.has(key) && value !== undefined) {
      updates[key] = value;
    }
  }

  if (Object.keys(updates).length === 0) {
    return errorResponse(400, 'No updatable profile fields were provided.');
  }

  const now = new Date().toISOString();
  const expressionAttributeNames = {};
  const expressionAttributeValues = {
    ':updatedAt': now,
    ':createdAt': now,
  };
  const setExpressions = ['#updatedAt = :updatedAt', '#createdAt = if_not_exists(#createdAt, :createdAt)'];
  expressionAttributeNames['#updatedAt'] = 'updatedAt';
  expressionAttributeNames['#createdAt'] = 'createdAt';

  if (email) {
    expressionAttributeNames['#email'] = 'email';
    expressionAttributeValues[':email'] = email;
    setExpressions.push('#email = if_not_exists(#email, :email)');
  }

  for (const [field, value] of Object.entries(updates)) {
    const nameKey = `#${field}`;
    const valueKey = `:${field}`;
    expressionAttributeNames[nameKey] = field;
    expressionAttributeValues[valueKey] = value;
    setExpressions.push(`${nameKey} = ${valueKey}`);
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

  return jsonResponse(200, result.Attributes ?? { userId, ...updates });
});
