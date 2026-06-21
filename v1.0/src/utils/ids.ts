export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function touch<T extends { createdAt: string; updatedAt: string }>(row: Omit<T, "createdAt" | "updatedAt"> & Partial<Pick<T, "createdAt" | "updatedAt">>): T {
  const now = new Date().toISOString();
  return {
    ...row,
    createdAt: row.createdAt ?? now,
    updatedAt: now
  } as T;
}
