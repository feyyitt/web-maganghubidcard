export default function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-main flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-cyan/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan animate-spin"></div>
        </div>
        <p className="text-white/60 text-sm font-medium tracking-wide">Memuat...</p>
      </div>
    </div>
  );
}
