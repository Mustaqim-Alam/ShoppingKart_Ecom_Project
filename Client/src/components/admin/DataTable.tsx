import { ReactNode, useMemo } from "react";
import { LuArrowDown, LuArrowUp, LuChevronLeft, LuChevronRight, LuSearch } from "react-icons/lu";
import {
  Column,
  useGlobalFilter,
  usePagination,
  useSortBy,
  useTable,
} from "react-table";
import { cn } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Skeleton } from "../ui/Feedback";

type Props<T extends Record<string, unknown>> = {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  pageSize?: number;
  /** Placeholder for the search box; no search box when omitted. */
  searchPlaceholder?: string;
  empty?: ReactNode;
  /** Extra controls shown to the right of the search box. */
  toolbar?: ReactNode;
  /** Column ids that are searchable but not shown. */
  initialHidden?: string[];
};

/** Sortable, searchable, paginated table on react-table v7. */
function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading,
  pageSize = 10,
  searchPlaceholder,
  empty = "Nothing here yet.",
  toolbar,
  initialHidden,
}: Props<T>) {
  const initialState = useMemo(
    () => ({ pageSize, hiddenColumns: initialHidden ?? [] }),
    [pageSize, initialHidden]
  );
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    page,
    prepareRow,
    nextPage,
    previousPage,
    canNextPage,
    canPreviousPage,
    pageCount,
    setGlobalFilter,
    rows,
    state: { pageIndex, globalFilter },
  } = useTable({ columns, data, initialState, autoResetPage: false }, useGlobalFilter, useSortBy, usePagination);

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      {(searchPlaceholder || toolbar) && (
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
          {searchPlaceholder && (
            <div className="relative w-full max-w-xs">
              <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={(globalFilter as string) ?? ""}
                onChange={(e) => setGlobalFilter(e.target.value || undefined)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 w-full rounded-lg border border-zinc-300 bg-white pr-3 pl-9 text-sm focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          )}
          {toolbar && <div className="ml-auto flex items-center gap-2">{toolbar}</div>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table {...getTableProps()} className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs font-medium text-zinc-500 uppercase dark:bg-zinc-900/60">
            {headerGroups.map((group) => {
              const { key, ...rest } = group.getHeaderGroupProps();
              return (
                <tr key={key} {...rest}>
                  {group.headers.map((column) => {
                    const { key: colKey, ...colRest } = column.getHeaderProps(
                      column.getSortByToggleProps({ title: undefined })
                    );
                    return (
                      <th
                        key={colKey}
                        {...colRest}
                        scope="col"
                        className={cn(
                          "px-4 py-3 font-medium tracking-wide whitespace-nowrap",
                          column.canSort && "cursor-pointer select-none hover:text-zinc-900 dark:hover:text-white"
                        )}
                        aria-sort={
                          column.isSorted ? (column.isSortedDesc ? "descending" : "ascending") : undefined
                        }
                      >
                        <span className="inline-flex items-center gap-1">
                          {column.render("Header")}
                          {column.isSorted &&
                            (column.isSortedDesc ? (
                              <LuArrowDown className="size-3.5" />
                            ) : (
                              <LuArrowUp className="size-3.5" />
                            ))}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              );
            })}
          </thead>
          <tbody {...getTableBodyProps()} className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {loading ? (
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  <td colSpan={columns.length} className="px-4 py-3">
                    <Skeleton className="h-8" />
                  </td>
                </tr>
              ))
            ) : page.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-zinc-500">
                  {globalFilter ? "No results match your search." : empty}
                </td>
              </tr>
            ) : (
              page.map((row) => {
                prepareRow(row);
                const { key, ...rest } = row.getRowProps();
                return (
                  <tr key={key} {...rest} className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    {row.cells.map((cell) => {
                      const { key: cellKey, ...cellRest } = cell.getCellProps();
                      return (
                        <td key={cellKey} {...cellRest} className="px-4 py-3 align-middle whitespace-nowrap">
                          {cell.render("Cell")}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!loading && pageCount > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-zinc-200 px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800">
          <span>
            {rows.length} result{rows.length === 1 ? "" : "s"} · page {pageIndex + 1} of {pageCount}
          </span>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" onClick={previousPage} disabled={!canPreviousPage}>
              <LuChevronLeft className="size-4" /> Prev
            </Button>
            <Button variant="outline" size="sm" onClick={nextPage} disabled={!canNextPage}>
              Next <LuChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
