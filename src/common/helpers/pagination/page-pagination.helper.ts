// common/helpers/pagination/page-pagination.helper.ts

interface PagePaginationOptions {
  model: any; // prisma model
  where?: any;
  orderBy?: any;
  page?: number;
  limit?: number;
  select?: any;
  include?: any;
}

export async function pagePaginate({
  model,
  where = {},
  orderBy,
  page = 1,
  limit = 10,
  select,
  include,
}: PagePaginationOptions) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(Math.max(1, limit), 100);

  const skip = (safePage - 1) * safeLimit;

  const [data, total] = await Promise.all([
    model.findMany({
      where,
      orderBy,
      skip,
      take: safeLimit,
      ...(select ? { select } : {}),
      ...(include ? { include } : {}),
    }),
    model.count({ where }),
  ]);

  return {
    data,
    page: safePage,
    limit: safeLimit,
    total,
  };
}
