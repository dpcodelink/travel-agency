"use client";
import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  getFilteredRowModel,
  getSortedRowModel,
  PaginationState,
  SortingState,
  Updater,
} from "@tanstack/react-table";
import { DataGrid } from "@/components/ui/data-grid";
import { DataGridTable } from "@/components/ui/data-grid-table";
import { DataGridPagination } from "@/components/ui/data-grid-pagination";
import { DataGridColumnHeader } from "@/components/ui/data-grid-column-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTable,
  CardFooter,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Filter, Search, X } from "lucide-react";

export interface Column<T extends object> {
  key: Extract<keyof T, string> | string;
  header: string;
  className?: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

export interface TableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  searchPlaceholder?: string;
  filterComponent?: React.ReactNode;
  serverSide?: boolean;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onSortChange?: (sorting: SortingState) => void;
  onSearch?: (term: string) => void;
  isLoading?: boolean;
  isFetching?: boolean;
  currentPage?: number;
  pageSize?: number;
  noCard?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headerActions?: React.ReactNode;
  inlineFilters?: React.ReactNode;
}

export default function Table<T extends object>({
  columns,
  data,
  searchPlaceholder = "Search...",
  filterComponent,
  serverSide = false,
  totalItems = 0,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  onSearch,
  isLoading = false,
  isFetching = false,
  currentPage: currentPageProp = 1,
  pageSize: pageSizeProp = 10,
  noCard = false,
  title,
  description,
  headerActions,
  inlineFilters,
}: TableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: currentPageProp - 1,
    pageSize: pageSizeProp,
  });

  useEffect(() => {
    setPagination({
      pageIndex: currentPageProp - 1,
      pageSize: pageSizeProp,
    });
  }, [currentPageProp, pageSizeProp]);

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    setPagination(updater);
  };

  const prevPagination = useRef(pagination);
  useEffect(() => {
    if (serverSide) {
      if (
        pagination.pageIndex !== prevPagination.current.pageIndex &&
        onPageChange
      ) {
        onPageChange(pagination.pageIndex + 1);
      }
      if (
        pagination.pageSize !== prevPagination.current.pageSize &&
        onPageSizeChange
      ) {
        onPageSizeChange(pagination.pageSize);
      }
    }
    prevPagination.current = pagination;
  }, [pagination, serverSide, onPageChange, onPageSizeChange]);

  const onSearchRef = useRef(onSearch);
  const prevSearchTermRef = useRef(searchTerm);
  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  // Trigger search callback if server-side (skip initial mount empty string)
  useEffect(() => {
    if (prevSearchTermRef.current === searchTerm) return;
    prevSearchTermRef.current = searchTerm;
    if (serverSide && onSearchRef.current) {
      const timeoutId = setTimeout(() => {
        onSearchRef.current?.(searchTerm);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [searchTerm, serverSide]);

  useEffect(() => {
    if (!serverSide && searchTerm) {
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }
  }, [searchTerm, serverSide]);

  const tanstackColumns = useMemo<ColumnDef<T>[]>(() => {
    return columns.map((col) => ({
      accessorKey: col.key as string,
      enableSorting: col.sortable ?? false,
      sortingFn: (rowA, rowB, columnId) => {
        const a = rowA.getValue(columnId);
        const b = rowB.getValue(columnId);
        if (a === b) return 0;
        if (a === null || a === undefined || a === "") return 1;
        if (b === null || b === undefined || b === "") return -1;
        const numA = Number(a);
        const numB = Number(b);
        if (!isNaN(numA) && !isNaN(numB)) {
          return numA - numB;
        }
        return String(a).localeCompare(String(b), undefined, {
          numeric: true,
          sensitivity: "base",
        });
      },
      header: ({ column }) => (
        <DataGridColumnHeader
          title={col.header}
          column={column}
          visibility={true}
        />
      ),
      cell: (info) => {
        if (col.render) {
          return col.render(info.row.original);
        }
        const val = info.getValue();
        return val === null || val === undefined || val === "" ? (
          <span>-</span>
        ) : (
          (val as React.ReactNode)
        );
      },
      meta: {
        headerClassName: col.className,
        cellClassName: col.className,
        skeleton: (
          <div className="h-4 w-full animate-pulse rounded-md bg-muted/60" />
        ),
      },
    })) as ColumnDef<T>[];
  }, [columns]);

  const [sorting, setSorting] = useState<SortingState>([]);

  const handleSortingChange = (updater: Updater<SortingState>) => {
    setSorting(updater);
  };

  const prevSorting = useRef(sorting);
  useEffect(() => {
    if (serverSide && onSortChange && sorting !== prevSorting.current) {
      onSortChange(sorting);
    }
    prevSorting.current = sorting;
  }, [sorting, serverSide, onSortChange]);

  const handleGlobalFilterChange = (updater: Updater<string>) => {
    setSearchTerm(updater);
  };

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: tanstackColumns,
    pageCount: serverSide
      ? Math.ceil(totalItems / pagination.pageSize)
      : undefined,
    state: {
      pagination,
      globalFilter: serverSide ? undefined : searchTerm,
      sorting,
    },
    onSortingChange: handleSortingChange,
    onPaginationChange: handlePaginationChange,
    onGlobalFilterChange: handleGlobalFilterChange,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: serverSide,
    manualFiltering: serverSide,
    manualSorting: Boolean(serverSide && onSortChange),
    autoResetPageIndex: false,
  });

  const SearchBar = (
    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 flex-1 w-full sm:w-auto">
      <div className="relative w-full sm:max-w-[250px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={searchPlaceholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 pr-8 w-full"
        />
        {searchTerm && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearchTerm("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {inlineFilters && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">
          {inlineFilters}
        </div>
      )}
    </div>
  );

  const FilterButton = filterComponent && (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id="table-btn-1"
          name="tableBtn1"
          variant="outline"
          className="gap-2"
        >
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <div className="space-y-4">
          <h4 className="font-medium leading-none">Filter Options</h4>
          <hr />
          {filterComponent}
        </div>
      </PopoverContent>
    </Popover>
  );

  const content = noCard ? (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-5">
      {SearchBar}
      <div className="flex items-center justify-end gap-2 w-full md:w-auto">
        {FilterButton}
        {headerActions}
      </div>
    </div>
  ) : (
    <CardHeader className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 md:p-5 md:px-5">
      {title || description ? (
        <div className="w-full md:w-auto mb-2 md:mb-0">
          {title && <CardTitle>{title}</CardTitle>}
          {description && (
            <CardDescription className="mb-0">{description}</CardDescription>
          )}
        </div>
      ) : (
        SearchBar
      )}

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 w-full md:w-auto">
        {title || description ? SearchBar : null}
        <div className="flex items-center justify-end gap-2 w-full md:w-auto">
          {FilterButton}
          {headerActions}
        </div>
      </div>
    </CardHeader>
  );

  return (
    <DataGrid
      table={table}
      recordCount={
        serverSide ? totalItems : table.getFilteredRowModel().rows.length
      }
      isLoading={isLoading}
      loadingMode="skeleton"
      tableClassNames={{ edgeCell: "px-5" }}
    >
      <Card
        className={`${noCard ? "border-0 shadow-none bg-transparent" : ""} ${isFetching ? "opacity-60 transition-opacity duration-200" : "transition-opacity duration-200"}`}
      >
        {content}
        <CardTable className={noCard ? "border-y border-border" : ""}>
          <ScrollArea>
            <DataGridTable />
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardTable>
        <CardFooter className={noCard ? "border-none" : ""}>
          <DataGridPagination />
        </CardFooter>
      </Card>
    </DataGrid>
  );
}
