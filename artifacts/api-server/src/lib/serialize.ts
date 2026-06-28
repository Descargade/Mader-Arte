export function serializeRow<T extends Record<string, unknown>>(row: T): T {
  const result = { ...row };
  for (const key of Object.keys(result)) {
    if (result[key] instanceof Date) {
      (result as Record<string, unknown>)[key] = (result[key] as Date).toISOString();
    }
  }
  return result;
}
