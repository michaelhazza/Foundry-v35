import type { Request } from 'express';

export function requireIntParam(req: Request, name: string): number {
  const value = req.params[name];
  if (!value) {
    throw new ValidationError(`Missing required parameter: ${name}`);
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed) || parsed < 1) {
    throw new ValidationError(`Invalid parameter "${name}": must be a positive integer`);
  }
  return parsed;
}

export function parseQueryInt(query: unknown, defaultValue: number): number {
  if (query === undefined || query === null || query === '') {
    return defaultValue;
  }
  const parsed = parseInt(String(query), 10);
  if (isNaN(parsed)) {
    return defaultValue;
  }
  return parsed;
}

export function parsePositiveInt(query: unknown, defaultValue: number): number {
  const value = parseQueryInt(query, defaultValue);
  return value < 1 ? defaultValue : value;
}

class ValidationError extends Error {
  public statusCode = 400;
  public code = 'VAL-001';
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
