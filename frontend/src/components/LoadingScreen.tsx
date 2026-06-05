export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-f1-carbon flex flex-col items-center justify-center gap-6 z-50">
      <div className="relative">
        <div className="w-16 h-16 border-2 border-f1-border rounded-full animate-spin border-t-f1-red" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 bg-f1-red rounded-full" />
        </div>
      </div>
      <div className="text-center">
        <div className="font-display text-white font-bold tracking-widest text-lg">F1 DASHBOARD</div>
        <div className="text-gray-500 font-mono text-xs mt-1 animate-pulse">Initialising data feed…</div>
      </div>
    </div>
  );
}
