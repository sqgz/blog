export function createHealthPayload(now = new Date()) {
  return {
    ok: true,
    service: "security-learning-blog",
    time: now.toISOString()
  };
}
