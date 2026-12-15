import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

const Dropdown = ({
    options,
    selectedOption,
    onSelect,
    placeholder = "Select an option",
    width = "w-32",
    buttonClassName = "", // Custom button className
    icon = null, // Optional icon component to display before text
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState("bottom");
    const [horizontalAlign, setHorizontalAlign] = useState("left");
    const [menuRect, setMenuRect] = useState(null);
    const dropdownRef = useRef(null);
    const optionsRef = useRef(null);

    // Close dropdown on outside click. The panel is portalled to <body>, so it
    // is NOT a DOM descendant of dropdownRef — check it separately.
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
                !(optionsRef.current && optionsRef.current.contains(event.target))) {
                setIsOpen(false);
            }
        };

        const handleScroll = (event) => {
            if (
                isOpen &&
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                !(optionsRef.current && optionsRef.current.contains(event.target))
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("touchstart", handleClickOutside);
        window.addEventListener("scroll", handleScroll, true);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
            window.removeEventListener("scroll", handleScroll, true);
        };
    }, [isOpen]);
    // Add isOpen to dependency array to update listener when dropdown state changes

    // Auto position dropdown based on available space; returns the viewport
    // coords the portalled panel is anchored to.
    const checkDropdownPosition = () => {
        if (dropdownRef.current) {
            const rect = dropdownRef.current.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            const windowWidth = window.innerWidth;
            const dropdownHeight = 200; // Approximate dropdown height
            const dropdownWidth = rect.width; // Use actual dropdown width

            // Check top/bottom space and adjust position
            if (rect.bottom + dropdownHeight > windowHeight) {
                setPosition("top");
            } else {
                setPosition("bottom");
            }

            // Check left/right space and adjust position
            if (rect.left + dropdownWidth > windowWidth) {
                setHorizontalAlign("right");
            } else {
                setHorizontalAlign("left");
            }

            setMenuRect({ top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width });
        }
    };

    // Handle dropdown toggle and position check
    const handleToggle = (e) => {
        e.stopPropagation(); // Prevent event bubbling
        setIsOpen((prev) => {
            const newState = !prev;
            if (newState) {
                checkDropdownPosition(); // Check position when opening
            }
            return newState;
        });
    };

    // Recheck position on window resize
    useEffect(() => {
        if (isOpen) {
            checkDropdownPosition();
        }

        const handleResize = () => {
            if (isOpen) {
                checkDropdownPosition();
            }
        };

        window.addEventListener("resize", handleResize);
        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, [isOpen]);

    // Flex layout is the component's job (text left, chevron right) — callers
    // only pass borders/spacing/colors, never layout.
    const defaultButtonClass = "border rounded-lg px-3 py-2 bg-white text-xs hover:bg-gray-50 w-full";
    const buttonClass = `flex items-center justify-between gap-2 w-full whitespace-nowrap ${buttonClassName || defaultButtonClass}`;
    const isPrimaryBg = buttonClassName.includes("bg-primary") || buttonClassName.includes("bg-primary");
    const textColor = isPrimaryBg ? "text-white" : "text-foreground";
    const chevronColor = isPrimaryBg ? "text-white" : "text-foreground";

    return (
        <div className={`relative ${width} h-8.5`} ref={dropdownRef}>
            <button
                type="button"
                onClick={handleToggle}
                disabled={disabled}
                className={`${buttonClass} disabled:cursor-not-allowed disabled:opacity-50`}
            >
                <span className={`flex min-w-0 items-center gap-2 truncate ${textColor} text-sm`}>
                    {icon && icon}
                    {selectedOption || placeholder}
                </span>
                <ChevronDown
                    className={`h-4 w-4 shrink-0 ${chevronColor} transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""}`}
                />
            </button>

            {isOpen && menuRect && createPortal(
                <div
                    ref={optionsRef}
                    style={{
                        position: "fixed",
                        top: position === "bottom" ? menuRect.bottom + 4 : undefined,
                        bottom: position === "top" ? window.innerHeight - menuRect.top + 4 : undefined,
                        left: horizontalAlign === "left" ? menuRect.left : undefined,
                        right: horizontalAlign === "right" ? window.innerWidth - menuRect.left - menuRect.width : undefined,
                        width: menuRect.width,
                        zIndex: 9999,
                        // Radix sets pointer-events:none on <body> while a modal
                        // (Sheet/Dialog) is open; being portalled outside its
                        // content means we inherit it and go click-dead.
                        pointerEvents: "auto",
                    }}
                    className="bg-white border rounded-lg shadow-lg overflow-y-auto max-h-80"
                    onClick={(e) => e.stopPropagation()}
                >
                    {options.map((option,index) => (
                        <div
                            key={index}
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelect(option);
                                setIsOpen(false);
                            }}
                            className="px-3 py-2 text-xs hover:bg-primary-light cursor-pointer flex items-center justify-between"
                        >
                            {option}
                            {selectedOption === option && (
                                <Check size={16} className="text-primary" />
                            )}
                        </div>
                    ))}
                </div>,
                document.body,
            )}
        </div>
    );
};

export default Dropdown;