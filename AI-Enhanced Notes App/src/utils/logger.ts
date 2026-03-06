export const logger = {
  info: (...args: unknown[]) => console.info("[notes]", ...args),
  warn: (...args: unknown[]) => console.warn("[notes]", ...args),
  error: (...args: unknown[]) => console.error("[notes]", ...args)
};
