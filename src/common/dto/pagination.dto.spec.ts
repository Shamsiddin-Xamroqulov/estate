import { paginate, toPaginatedResult } from './pagination.helpers';

describe('pagination helpers', () => {
  it('computes skip/take safely', () => {
    expect(paginate(2, 10)).toEqual({
      skip: 10,
      take: 10,
      page: 2,
      limit: 10,
    });
  });

  it('clamps invalid values', () => {
    expect(paginate(0, 0)).toEqual({
      skip: 0,
      take: 1,
      page: 1,
      limit: 1,
    });
    expect(paginate(1, 500).limit).toBe(100);
  });

  it('builds paginated payload', () => {
    expect(toPaginatedResult([1, 2], 25, 1, 10)).toEqual({
      data: [1, 2],
      meta: { total: 25, page: 1, limit: 10, totalPages: 3 },
    });
  });
});
