import { useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import type { UserListItem } from '../types';

export const USER_PAGE_SIZE = 20;

export const usersKeys = {
  all: ['users'] as const,
  list: (search: string) => ['users', search] as const,
};

export const useUsers = (search: string) => {
  const query = useInfiniteQuery({
    queryKey: usersKeys.list(search),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      api.getUsers({ search, page: pageParam, pageSize: USER_PAGE_SIZE }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasMore
        ? lastPage.pagination.page + 1
        : undefined,
  });

  const users: UserListItem[] =
    query.data?.pages.flatMap((page) => page.data) ?? [];

  return { ...query, users };
};

export const useDebouncedValue = <T,>(value: T, delay = 300): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};
