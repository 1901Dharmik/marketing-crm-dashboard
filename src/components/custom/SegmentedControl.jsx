export const SegmentedControl = ({ options, value, onChange }) => {
  return (
    <div className="flex items-center justify-between bg-white border border-gray-200 rounded-full shadow-[0px_1.5px_3px_0.2px_#00000014] px-1 py-1 w-fit">
      {options.map((option, i) => (
        <button
          key={i}
          onClick={() => onChange(option.value)}
          className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200
            ${
              value === option.value
                ? "bg-[#F0F6FF] text-[#0A66FF]" // Active tab
                : "text-gray-600 hover:text-black"
            }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};