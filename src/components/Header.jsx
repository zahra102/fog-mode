export default function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-fog-600 flex items-center justify-center text-lg shadow-lg glow-fog">
            🚂
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">Fog Mode</h1>
            <p className="text-xs text-slate-500 leading-tight">Train Connection Risk Predictor</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500
                        bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse-slow"></span>
          Sample Data Mode
        </div>
      </div>
    </header>
  )
}
