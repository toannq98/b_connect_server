// src/common/helpers/omit.helper.ts
export function omit<
  T extends Record<string, any>,
  K extends readonly (keyof T)[],
>(obj: T, keys: K): Omit<T, K[number]> {
  const clone = { ...obj };
  keys.forEach((key) => delete clone[key]);
  return clone;
}
