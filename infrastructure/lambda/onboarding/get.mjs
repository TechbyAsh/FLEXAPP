// GET /me/onboarding - return the current onboarding status and saved answers.

import { GetCommand } from '@aws-sdk/lib-dynamodb';
import { documentClient, USERS_TABLE_NAME } from '../shared/dynamo.mjs';
import { getUserId, jsonResponse, withErrorHandling } from '../shared/auth.mjs';

export const handler = withErrorHandling(async (event) => {
  const userId = getUserId(event);

  const result = await documentClient.send(
    new GetCommand({
      TableName: USERS_TABLE_NAME,
      Key: { userId },
      ProjectionExpression:
        'userId, onboardingComplete, onboarding, fitnessGoal, experienceLevel, dateOfBirth, heightCm, weightKg, onboardingCompletedAt',
    }),
  );

  const item = result.Item ?? {};
  return jsonResponse(200, {
    userId,
    onboardingComplete: Boolean(item.onboardingComplete),
    onboardingCompletedAt: item.onboardingCompletedAt,
    onboarding: item.onboarding ?? null,
    fitnessGoal: item.fitnessGoal ?? null,
    experienceLevel: item.experienceLevel ?? null,
    dateOfBirth: item.dateOfBirth ?? null,
    heightCm: item.heightCm ?? null,
    weightKg: item.weightKg ?? null,
  });
});
