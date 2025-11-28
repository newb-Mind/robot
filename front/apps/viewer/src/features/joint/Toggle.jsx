export default function Toggle({ checked, onChange, left = "on", leftColor = "bg-slate-600", right = "off", rightColor = "bg-emerald-500" }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`
        relative w-16 h-8 rounded-full transition 
        cursor-pointer
        ${checked ? rightColor : leftColor}
      `}
    >
      {/* Label Left / Right */}
      <span className="
        absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-white
      ">
        {left}
      </span>

      <span className="
        absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-white
      ">
        {right}
      </span>

      {/* Circle */}
      <span
        className={`
          absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition
          ${checked ? "translate-x-8" : "translate-x-0"}
        `}
      />
    </button>
  );
}
