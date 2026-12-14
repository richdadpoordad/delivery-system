export default function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-6">
          {/* Outer spinning ring */}
          <div className="absolute inset-0 border-4 border-emerald-200 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-transparent border-t-emerald-600 rounded-full animate-spin"></div>
          
          {/* Inner spinning ring */}
          <div className="absolute inset-3 border-4 border-teal-200 rounded-full"></div>
          <div className="absolute inset-3 border-4 border-transparent border-t-teal-600 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
          
          {/* Center dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-4 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full animate-pulse"></div>
          </div>
        </div>
        
        <div className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
          Loading...
        </div>
        <div className="text-gray-600 text-sm">Please wait</div>
      </div>
    </div>
  );
}
