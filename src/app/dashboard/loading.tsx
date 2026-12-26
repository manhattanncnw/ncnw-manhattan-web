export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[#18191A] text-white py-10 px-6">
        <div className="max-w-6xl mx-auto space-y-3 animate-pulse">
          <div className="h-3 w-28 bg-white/20 rounded-sm" />
          <div className="h-8 w-64 bg-white/20 rounded-sm" />
          <div className="h-4 w-96 max-w-full bg-white/10 rounded-sm" />
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-20 bg-[#F9F7FC] border border-gray-200 rounded-sm" />
          <div className="h-20 bg-[#F9F7FC] border border-gray-200 rounded-sm" />
          <div className="h-20 bg-[#F9F7FC] border border-gray-200 rounded-sm" />
        </div>
        <div className="h-64 bg-[#F9F7FC] border border-gray-200 rounded-sm" />
      </main>
    </div>
  )
}
