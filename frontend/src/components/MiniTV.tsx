interface Props {
  streamUrl?: string;
}

export function MiniTV({ streamUrl }: Props) {
  return (
    <div className="bg-f1-panel rounded-lg border border-f1-border overflow-hidden">
      <div className="px-4 py-2 border-b border-f1-border flex items-center justify-between">
        <span className="text-f1-red font-display text-xs font-bold tracking-widest">F1 TV</span>
        <span className="text-gray-600 text-xs font-mono">Stream placeholder</span>
      </div>

      {streamUrl ? (
        <div className="aspect-video">
          <iframe
            src={streamUrl}
            className="w-full h-full"
            allowFullScreen
            title="F1 Stream"
          />
        </div>
      ) : (
        <div className="aspect-video bg-f1-carbon flex flex-col items-center justify-center gap-4 relative overflow-hidden">
          {/* Animated background lines */}
          <div className="absolute inset-0 opacity-10">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="absolute h-px bg-f1-red"
                style={{
                  top: `${(i + 1) * 12}%`,
                  left: '-100%',
                  right: '-100%',
                  animation: `slideIn ${1 + i * 0.2}s ease-out forwards`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full border-2 border-f1-border flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-gray-600 fill-current">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <div className="text-center">
              <div className="text-gray-400 font-display text-sm font-bold tracking-widest">NO STREAM CONFIGURED</div>
              <div className="text-gray-600 text-xs font-mono mt-1">Add a legal stream URL in Settings</div>
            </div>
            <div className="text-xs font-mono text-gray-700 text-center max-w-xs px-4">
              F1TV requires a subscription. You can connect a legal third-party stream by adding its embed URL in the Settings panel.
            </div>
          </div>
        </div>
      )}

      <div className="px-4 py-2 bg-black/20 flex items-center gap-3 text-xs font-mono text-gray-600">
        <span>📺</span>
        <span>Connect a legal stream via Settings → Stream URL</span>
      </div>
    </div>
  );
}
