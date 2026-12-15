import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const OffCanvas = ({
  isOpen = false,
  onClose = () => {},
  position = "right",
  width = "w-96",
  header = null,
  footer = null,
  children,
  overlay = true,
  className = "",
}) => {
  const slideDirection = position === "left" ? "-100%" : "100%";
  const positionClass = position === "left" ? "left-0" : "right-0";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          {/* Overlay */}
          {overlay && (
            <motion.div
              className="absolute inset-0 bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
          )}

          {/* Drawer */}
          <motion.div
            className={`absolute top-0 h-full bg-white shadow-xl flex flex-col ${width} ${positionClass} ${className}`}
            initial={{ x: slideDirection }}
            animate={{ x: 0 }}
            exit={{ x: slideDirection }}
            transition={{ type: "tween", duration: 0.3 }}
          >
            {/* Header */}
            <div className="shrink-0 p-3 border-b relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 rounded-md hover:bg-gray-100 transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
              {header}
            </div>

            {/* Content */}
            <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4">
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="shrink-0 p-3 border-t bg-gray-50">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default OffCanvas;
