// Synthetic HTTP outcomes for contract testing. No network requests are made.
export const probeFailureFixtures = Object.freeze([
  Object.freeze({ name: "unauthorized", status: 401, message: "Endpoint returned HTTP 401." }),
  Object.freeze({ name: "forbidden", status: 403, message: "Endpoint returned HTTP 403." }),
  Object.freeze({ name: "rate-limited", status: 429, message: "Endpoint returned HTTP 429." }),
  Object.freeze({ name: "upstream-error", status: 500, message: "Endpoint returned HTTP 500." }),
  Object.freeze({ name: "gateway-timeout", status: 504, message: "Endpoint returned HTTP 504." })
]);
