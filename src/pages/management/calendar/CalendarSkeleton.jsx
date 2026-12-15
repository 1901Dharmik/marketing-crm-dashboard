const CalendarSkeleton = () => {
  return (
    <div className="w-full animate-pulse">


      {/* Week Days */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-4 bg-gray-200 rounded" />
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }).map((_, i) => (
          <div
            key={i}
            className="h-24 sm:h-28 md:h-32 border border-gray-200 rounded-lg p-2"
          >
            {/* Date */}
            <div className="h-3 w-6 bg-gray-200 rounded mb-2" />

            {/* Events */}
            <div className="space-y-1">
              <div className="h-3 w-full bg-gray-200 rounded" />
              <div className="h-3 w-3/4 bg-gray-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarSkeleton;
