export function CardSkeleton() {
  return (
    <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="bg-gray-200 rounded-lg w-12 h-12"></div>
        <div className="bg-gray-200 rounded w-16 h-6"></div>
      </div>
      <div className="bg-gray-200 rounded w-24 h-8 mb-2"></div>
      <div className="bg-gray-200 rounded w-32 h-4"></div>
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <tr className="border-b border-gray-100 animate-pulse">
      <td className="py-4 px-4">
        <div className="bg-gray-200 rounded w-24 h-4"></div>
      </td>
      <td className="py-4 px-4">
        <div className="bg-gray-200 rounded w-32 h-4"></div>
      </td>
      <td className="py-4 px-4">
        <div className="bg-gray-200 rounded w-20 h-4"></div>
      </td>
      <td className="py-4 px-4">
        <div className="bg-gray-200 rounded w-16 h-4"></div>
      </td>
    </tr>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 animate-pulse">
      <div className="flex items-start space-x-4">
        <div className="bg-gray-200 rounded-xl w-16 h-16"></div>
        <div className="flex-1 space-y-3">
          <div className="bg-gray-200 rounded w-3/4 h-6"></div>
          <div className="bg-gray-200 rounded w-1/2 h-4"></div>
          <div className="flex space-x-4">
            <div className="bg-gray-200 rounded w-20 h-4"></div>
            <div className="bg-gray-200 rounded w-20 h-4"></div>
            <div className="bg-gray-200 rounded w-20 h-4"></div>
          </div>
        </div>
        <div className="bg-gray-200 rounded-xl w-24 h-10"></div>
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 animate-pulse">
      <div className="bg-gray-200 rounded w-48 h-6 mb-6"></div>
      <div className="space-y-4">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4">
            <div className="bg-gray-200 rounded w-16 h-4"></div>
            <div className="flex-1 bg-gray-200 rounded-full h-10"></div>
            <div className="bg-gray-200 rounded w-20 h-4"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Skeleton */}
        <div className="mb-8 animate-pulse">
          <div className="bg-gray-200 rounded w-48 h-8 mb-2"></div>
          <div className="bg-gray-200 rounded w-64 h-4"></div>
        </div>

        {/* Cards Skeleton */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>

        {/* Content Skeleton */}
        <div className="space-y-4">
          <ListItemSkeleton />
          <ListItemSkeleton />
          <ListItemSkeleton />
        </div>
      </div>
    </div>
  );
}
