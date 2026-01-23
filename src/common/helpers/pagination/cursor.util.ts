// common/pagination/cursor.util.ts
export type CursorPayload = Record<string, any>;

export function encodeCursor(payload: CursorPayload) {
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

export function decodeCursor<T = CursorPayload>(cursor: string): T {
  return JSON.parse(Buffer.from(cursor, 'base64').toString());
}

type OrderBy = Record<string, 'asc' | 'desc'>;

export function buildCursorCondition<T>(
  orderBy: OrderBy[],
  cursor: Partial<T>,
) {
  const conditions: any[] = [];

  for (let i = 0; i < orderBy.length; i++) {
    const andCondition: any[] = [];

    // các key trước đó = cursor
    for (let j = 0; j < i; j++) {
      const key = Object.keys(orderBy[j])[0];
      andCondition.push({
        [key]: cursor[key as keyof T],
      });
    }

    // key hiện tại < hoặc >
    const currentOrder = orderBy[i];
    const key = Object.keys(currentOrder)[0];
    const direction = currentOrder[key];

    andCondition.push({
      [key]: {
        [direction === 'desc' ? 'lt' : 'gt']: cursor[key as keyof T],
      },
    });

    conditions.push({
      AND: andCondition,
    });
  }

  return { OR: conditions };
}
