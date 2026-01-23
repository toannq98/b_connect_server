// common/pagination/cursor-pagination.ts
import {
  encodeCursor,
  decodeCursor,
  buildCursorCondition,
} from './cursor.util';

interface CursorPaginationOptions<T> {
  model: any; // prisma model
  where?: any;
  orderBy: Record<string, 'asc' | 'desc'>[];
  limit?: number;
  cursor?: string;
  select?: any;
  include?: any;
}

export async function cursorPaginate<T>({
  model,
  where = {},
  orderBy,
  limit = 10,
  cursor,
  select,
  include,
}: CursorPaginationOptions<T>) {
  let cursorCondition = {};

  if (cursor) {
    const decoded = decodeCursor<Partial<T>>(cursor);
    cursorCondition = buildCursorCondition<T>(orderBy, decoded);
  }

  const records = await model.findMany({
    where: {
      ...where,
      ...cursorCondition,
    },
    orderBy,
    take: limit + 1,
    ...(select ? { select } : {}),
    ...(include ? { include } : {}),
  });

  const hasMore = records.length > limit;
  const data = hasMore ? records.slice(0, limit) : records;

  const lastItem = data[data.length - 1];

  const nextCursor = hasMore
    ? encodeCursor(
        orderBy.reduce((acc, order) => {
          const key = Object.keys(order)[0];
          acc[key] = lastItem[key];
          return acc;
        }, {} as any),
      )
    : null;

  return {
    data,
    nextCursor,
    hasMore,
  };
}
