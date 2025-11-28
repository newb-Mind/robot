// components/PaginationBar.jsx
export default function PaginationBar({
  page,
  totalPages,
  pageBlock,
  hasPrev,
  hasNext,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onPrevBlock,
  onNextBlock,
  onSelectPage,
  className = "",
}) {
  const baseBtn =
    "cursor-pointer inline-flex items-center justify-center px-2.5 h-8 rounded-md  font-medium " +
    "border border-border bg-background text-slate-300 " +
    "hover:bg-background-muted hover:text-white disabled:opacity-40 disabled:cursor-not-allowed";
  const pageBtnActive =
    "cursor-pointer inline-flex items-center justify-center px-3 h-8 rounded-md  font-semibold " +
    "bg-sky-500 text-white border border-sky-500";
  const pageBtn =
    "cursor-pointer inline-flex items-center justify-center px-3 h-8 rounded-md  font-medium " +
    "border border-border-700 bg-background text-slate-300 " +
    "hover:bg-background-muted hover:text-white";

  if (totalPages <= 0) return null;

  return (
    <div
      className={
        "flex items-center gap-1 text-slate-200 select-none " + className
      }
    >
      {/* << 첫 페이지 */}
      <button
        className={baseBtn}
        onClick={onFirst}
        disabled={pageBlock.includes(1)}
        aria-label="First page"
      >
        «
      </button>

      {/* < 한 페이지 이전 */}
      {hasPrev &&
        <button
          className={baseBtn}
          onClick={onPrev}
          disabled={!hasPrev}
          aria-label="Previous page"
        >
          ‹
        </button>}


      {/* … 이전 블록 */}
      <button
        className={baseBtn}
        onClick={onPrevBlock}
        disabled={pageBlock[0] === 1}
        aria-label="Previous page block"
      >
        …
      </button>

      {/* 숫자 페이지들 */}
      <div className="flex items-center gap-1 mx-1">
        {pageBlock.map((p) => (
          <button
            key={p}
            className={p === page ? pageBtnActive : pageBtn}
            onClick={() => onSelectPage(p)}
          >
            {p}
          </button>
        ))}
      </div>

      {/* … 다음 블록 */}
      <button
        className={baseBtn}
        onClick={onNextBlock}
        disabled={pageBlock[pageBlock.length - 1] === totalPages}
        aria-label="Next page block"
      >
        …
      </button>

      {/* > 한 페이지 다음 */}
      {onNext && <button
        className={baseBtn}
        onClick={onNext}
        disabled={!hasNext}
        aria-label="Next page"
      >
        ›
      </button>}

      {/* >> 마지막 페이지 */}
      <button
        className={baseBtn}
        onClick={onLast}
        disabled={pageBlock.includes(totalPages)}
        aria-label="Last page"
      >
        »
      </button>
    </div>
  );
}
