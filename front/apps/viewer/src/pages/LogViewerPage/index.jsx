import React, { useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";

import { LOG_HTTP_BASE } from "../../lib/api";
import LogTable from "../../features/log/LogTable";
import { columns } from "../../features/log/LogTable/columns";
import { PaginationBar, usePagination } from "@repo/components/pagination";
import { IoMdDownload } from "@repo/components/icons";
import { getLogFilename } from "./utils";
import { useToast } from "@repo/components/toast";
import useDebounce from "./useDebounce";
import { makeQueryString, fetchLogs } from "../../store/logSlice";

export default function LogViewerPage() {
  const dispatch = useDispatch();
  const { filters, total } = useSelector((s) => s.log);
  const { info, success, error } = useToast();

  const debouncedFilters = useDebounce(filters, 300);

  const pagination = usePagination({ blockSize: 6 });
  const { setTotalPages, setSize, size, page, setPage } = pagination;

  // ✅ 첫 로딩 / 필터 변경 여부 추적용
  const prevFilters = useRef(debouncedFilters);


  const fetchData = useCallback(
    async (isFilterChanged = false) => {
      try {
        const result = await dispatch(
          fetchLogs({
            filters: debouncedFilters,
            size,
            page: isFilterChanged ? 1 : page,
          })
        ).unwrap();

        const totalPages = Math.max(Math.ceil(result.total / size), 1);
        setTotalPages(totalPages);

        if (isFilterChanged) {
          setPage(1);
          success("검색 성공!!");
        }
      } catch (err) {
        console.error(err);
        error("검색 실패..");
      }
    },
    [dispatch, debouncedFilters, size, page]
  );


  useEffect(() => {
    const isFilterChanged =
      JSON.stringify(prevFilters.current) !== JSON.stringify(debouncedFilters);

    fetchData(isFilterChanged);

    if (isFilterChanged) {
      prevFilters.current = debouncedFilters;
    }
  }, [debouncedFilters, page, size]);


  const exportCSV = async () => {
    try {
      const params = makeQueryString({ filters, page, size });
      const url = `${LOG_HTTP_BASE}/api/logs/export?${params}`;

      info("Start file download..");

      const res = await fetch(url);

      if (!res.ok) throw new Error("다운로드 실패");

      const contentType = res.headers.get("content-type");

      const isCSV =
        contentType?.includes("text/csv") ||
        contentType?.includes("application/csv") ||
        contentType?.includes("text/plain");

      if (!isCSV) {
        const text = await res.text();

        let errMsg = "CSV Export 실패";
        try {
          const json = JSON.parse(text);
          errMsg = json?.detail || json?.message || errMsg;
        } catch (e) { }

        return error(errMsg);
      }

      const blob = await res.blob();

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = getLogFilename({ filters, page, size });

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(link.href);

      success("파일 다운로드 성공!!");
    } catch (e) {
      console.error(e);
      error("파일 다운로드 실패");
    }
  };

 
  return (
    <div className="bg-background border border-border rounded-3xl flex flex-col flex-1 overflow-hidden">
      <div className="flex-1 p-5 flex flex-col overflow-hidden h-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 text-slate-300 text-sm">
          <div>총 {total.toLocaleString()}건</div>

          <div className="space-x-4 flex items-center">
            <button
              onClick={exportCSV}
              className="
                inline-flex items-center justify-center
                w-9 h-9
                rounded-lg
                bg-slate-800 border border-slate-700
                text-slate-300
                shadow-sm
                hover:bg-slate-700 hover:text-white hover:border-slate-600
                active:scale-[0.97]
                transition-all
              "
            >
              <IoMdDownload />
            </button>

            <select
              value={size}
              onChange={(e) => setSize(parseInt(e.target.value))}
              className="bg-slate-900 border border-slate-700 rounded p-2 text-sm"
            >
              <option value={20}>20개씩</option>
              <option value={50}>50개씩</option>
              <option value={100}>100개씩</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 border border-border rounded-xl overflow-hidden h-full">
          <LogTable height="100%" columns={columns} />
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center mt-5">
          <PaginationBar
            {...pagination}
            onFirst={pagination.first}
            onLast={pagination.last}
            onPrevBlock={pagination.prevBlock}
            onNextBlock={pagination.nextBlock}
            onSelectPage={pagination.setPage}
          />
        </div>
      </div>
    </div>
  );
}
