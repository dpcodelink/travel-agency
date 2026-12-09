import { useState, createContext, useContext, useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export const PaginationContext = createContext<string>("");

export function usePaginationContext() {
  return useContext(PaginationContext);
}

export function useUrlPagination(initialPage = 1, initialLimit = 10) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const buildQueryString = (newPage: number, newLimit: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    params.set("limit", newLimit.toString());
    return params.toString() ? `?${params.toString()}` : "";
  };

  const currentQueryString = buildQueryString(page, limit);

  const handlePageChange = useCallback((newPage: number) => {
    setPage((prev) => {
      if (prev === newPage) return prev;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        params.set("page", newPage.toString());
        params.set("limit", limit.toString());
        const qs = params.toString() ? `?${params.toString()}` : "";
        window.history.replaceState(null, "", `${pathname}${qs}`);
      }
      return newPage;
    });
  }, [pathname, limit]);

  const handleLimitChange = useCallback((newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("page", "1");
      params.set("limit", newLimit.toString());
      const qs = params.toString() ? `?${params.toString()}` : "";
      window.history.replaceState(null, "", `${pathname}${qs}`);
    }
  }, [pathname]);

  return {
    page,
    limit,
    currentQueryString,
    handlePageChange,
    handleLimitChange,
  };
}
