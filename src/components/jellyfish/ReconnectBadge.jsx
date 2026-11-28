export default function ReconnectBadge({ className = '' }) {
  return (
    <span
      className={`absolute left-1/2 -top-[10px] z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/60 bg-[#06203a]/90 px-[5px] py-[1px] text-[9px] font-bold leading-none text-white ${className}`}
    >
      Reconnect...
    </span>
  );
}
