// GET /me - fetch the current user's profile from the flex-users DynamoDB table.

import { GetCommand } from '@aws-sdk/lib-dynamodb';
import { documentClient, USERS_TABLE_NAME } from '../shared/dynamo.mjs';
import {
  getUserId,
  getUserEmail,
  jsonResponse,
  withErrorHandling,
} from '../shared/auth.mjs';

export const handler = withErrorHandling(async (event) => {
  const userId = getUserId(event);

  const result = await documentClient.send(
    new GetCommand({
      TableName: USERS_TABLE_NAME,
      Key: { userId },
    }),
  );

  if (!result.Item) {
    // Return a minimal profile derived from JWT claims so the client always has
    // something to render even before the user has saved a profile record.
    return jsonResponse(200, {
      userId,
      email: getUserEmail(event),
      onboardingComplete: false,
      exists: false,
    });
  }

  return jsonResponse(200, { ...result.Item, exists: true });
});
