import { useCallback, useMemo, useState } from "react";

export default function usePagination({
  initialPage = 1,
  initialSize = 20,
  initialTotalPages = 1,
  initialTotalCount = 0,
  blockSize = 6,
  onChange, // page, size → 호출
} = {}) {
  const [page, setPage] = useState(initialPage);
  const [size, setSize] = useState(initialSize);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [totalCount, setTotalCount] = useState(initialTotalCount);

  /** --- Core update logic --- */
  const updatePage = useCallback(
    (p) => {
      setPage(p);
      onChange?.(p, size);
    },
    [onChange, size]
  );

  const updateSize = useCallback(
    (s) => {
      setSize(s);
      onChange?.(page, s);
    },
    [onChange, page]
  );

  /** --- Page move --- */
  const next = useCallback(
    () => page < totalPages && updatePage(page + 1),
    [page, totalPages, updatePage]
  );
  const prev = useCallback(
    () => page > 1 && updatePage(page - 1),
    [page, updatePage]
  );
  const first = () => updatePage(1);
  const last = () => updatePage(totalPages);



  /** --- Page block calculation (1 2 3 4 5 6) --- */
  const pageBlock = useMemo(() => {
    if (totalPages === 0) return [];

    const blockIndex = Math.floor((page - 1) / blockSize);
    const start = blockIndex * blockSize + 1;
    const end = Math.min(start + blockSize - 1, totalPages);

    return Array.from(
      { length: end - start + 1 },
      (_, i) => start + i
    );
  }, [page, totalPages, blockSize]);

  /** --- Block navigation (… 버튼) --- */
  const nextBlock = () => {
    const nextStart = pageBlock[pageBlock.length - 1] + 1;
    if (nextStart <= totalPages) updatePage(nextStart);
  };

  const prevBlock = () => {
    const prevStart = pageBlock[0] - 1;
    updatePage(prevStart >= 1 ? prevStart : 1);
  };

  return {
    /** 상태 */
    page,
    size,
    totalPages,


    /** setter */
    setPage: updatePage,
    setSize: updateSize,
    setTotalPages,

    /** 이동 */
    next,
    prev,
    first,
    last,
    nextBlock,
    prevBlock,

    /** 블록 */
    pageBlock,
  };
}
