import { ChevronRight } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const KPICard = ({
  title,
  value,
  change,
  isPositive,
  changeLabel,
  isLoading,
  showTooltip = false,
  tooltipContent = "",
  clickable = false,
  onClick,
  showArrow = false,
  loaderCount = 3,
  padding = "p-4",
  headerPadding = "mb-2",
  headerBgColor = "",
  isSelected = false,
  lineColor = "border-[#4F7D97]",
}) => {

  return (
    <>
      {isLoading ? (
        <>
        {Array.from({ length: loaderCount }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-lg p-4 border border-[#D2D6DB]"
            >
              <div className="h-4 w-24 bg-gray-200 rounded mb-2 mx-auto"></div>
              <div className="border-b border-dashed border-[#D2D6DB] mb-3"></div>
              <div className="h-6 w-20 bg-gray-200 rounded mb-1 mx-auto"></div>
              <div className="h-3 w-32 bg-gray-200 rounded mt-3 mx-auto"></div>
            </div>
          ))}
          </> 
      ) : (
        <div
          className={`relative bg-white rounded-lg ${padding} border border-[#D2D6DB]  text-center transition-all duration-200`}
          onClick={clickable ? () => onClick?.(title) : undefined}
        >
          {showArrow && (
            <ChevronRight
              size={16}
              className="absolute right-3 top-3 text-gray-500"
            />
          )}
          <div
            className={`flex items-center justify-center gap-1 ${headerBgColor} ${headerPadding}`}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    className={`text-sm text-black relative inline-block ${
                      showTooltip ? "cursor-pointer" : "cursor-default"
                    }`}
                    style={{ width: "fit-content" }}
                  >
                    {title || ""}
                    {(title === "At Risk" || !isSelected) && (
                      <span className={`absolute left-0 right-0 -bottom-1 border-t border-dashed ${lineColor}`} />
                    )}
                  </span>
                </TooltipTrigger>
                {showTooltip && tooltipContent && (
                  <TooltipContent>
                    <p className="max-w-xs">{tooltipContent}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className={`text-xl mt-3 font-semibold ${isSelected ? "text-[#C52031]" : "text-black"} mb-1`}>
            {value || 0}
          </div>
          <div
            className={`text-xs font-medium h-10 pt-3 ${isPositive ? "text-green-600" : "text-red-600"
              }`}
          >
            {change}
            <span className="text-xs text-[#979797] ml-1">
              {changeLabel || ""}
            </span>
          </div>
        </div>
      )}
    </>
  );
};

export default KPICard;
