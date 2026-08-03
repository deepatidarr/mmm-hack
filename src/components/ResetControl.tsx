export function ResetControl({ onReset }: { onReset: () => void }) {
  return (
    <button
      type="button"
      onClick={onReset}
      className="text-xs rounded-md border border-white/15 px-3 py-1.5 hover:border-red-400 hover:bg-red-500/10 transition-colors"
    >
      Reset scenario
    </button>
  );
}
