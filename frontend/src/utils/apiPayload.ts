export interface PaginationMeta {
  total?: number;
  skip?: number;
  take?: number;
}

export interface PaginatedPayload<T> {
  data?: T[];
  pagination?: PaginationMeta;
}

export type ListPayload<T> = PaginatedPayload<T> | T[] | null | undefined;

export function extractRows<T>(payload: ListPayload<T>): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

export function extractTotal<T>(payload: ListPayload<T>, rows: T[]): number {
  if (
    payload &&
    !Array.isArray(payload) &&
    typeof payload.pagination?.total === 'number'
  ) {
    return payload.pagination.total;
  }

  return rows.length;
}
