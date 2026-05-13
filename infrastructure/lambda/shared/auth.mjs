// Shared Lambda utilities for FLEX API handlers.
// Extracts the Cognito userId (sub) and other claims from the API Gateway HTTP API
// JWT authorizer context that is attached to every authorized request.

/**
 * Reads the JWT claims object from the API Gateway v2 event.
 * @param {object} event API Gateway v2 proxy event.
 * @returns {Record<string, string>} JWT claims map.
 */
export function getJwtClaims(event) {
  const claims = event?.requestContext?.authorizer?.jwt?.claims;
  if (!claims || typeof claims !== 'object') {
    throw new Error('Missing JWT claims on request context.');
  }
  return claims;
}

/**
 * Returns the Cognito user sub (used as the FLEX userId) from the JWT claims.
 * @param {object} event API Gateway v2 proxy event.
 * @returns {string} Cognito sub / FLEX userId.
 */
export function getUserId(event) {
  const claims = getJwtClaims(event);
  const sub = claims.sub;
  if (!sub || typeof sub !== 'string') {
    throw new Error('JWT claims are missing the "sub" attribute.');
  }
  return sub;
}

/**
 * Returns the user's email from the JWT claims if present.
 * @param {object} event API Gateway v2 proxy event.
 * @returns {string | undefined}
 */
export function getUserEmail(event) {
  const claims = getJwtClaims(event);
  const email = claims.email;
  return typeof email === 'string' ? email : undefined;
}

/**
 * Build a JSON HTTP response compatible with API Gateway HTTP APIs (payload v2).
 * @param {number} statusCode
 * @param {unknown} body
 * @param {Record<string,string>} [extraHeaders]
 */
export function jsonResponse(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body: body === undefined ? '' : JSON.stringify(body),
  };
}

/**
 * Standardized error envelope.
 */
export function errorResponse(statusCode, message, details) {
  return jsonResponse(statusCode, {
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
}

/**
 * Wraps a handler so that thrown errors become well-formed JSON responses.
 * @param {(event: object) => Promise<object>} handler
 */
export function withErrorHandling(handler) {
  return async (event) => {
    try {
      return await handler(event);
    } catch (error) {
      console.error('Unhandled error in Lambda handler:', error);
      const message = error instanceof Error ? error.message : 'Internal server error';
      const isClient = /missing|invalid|claims/i.test(message);
      return errorResponse(isClient ? 400 : 500, message);
    }
  };
}

/**
 * Parses the JSON body of an API Gateway v2 event.
 * Returns an empty object if there is no body.
 */
export function parseJsonBody(event) {
  if (!event?.body) {
    return {};
  }
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('Request body must be valid JSON.');
  }
}
