import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Plus } from 'lucide-react';

const SearchableSelect = ({
    options = [],
    value,
    onChange,
    placeholder = "Search...",
    renderOption = null,
    onAddNew = null,
    addNewLabel = "Add New",
    disabled = false,
    className = ""
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    // Find the selected option object
    const selectedOption = options.find(opt => opt.value === value);

    // Filter options based on search term
    const filteredOptions = options.filter(opt =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Handle clicking outside to close the dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
                setSearchTerm("");
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Reset exact state on open/close
    useEffect(() => {
        if (isOpen) {
            setSearchTerm("");
            setHighlightedIndex(0);
            if (inputRef.current) inputRef.current.focus();
        }
    }, [isOpen]);

    // Scroll highlighted item into view
    useEffect(() => {
        if (isOpen && listRef.current && highlightedIndex >= 0) {
            const listElement = listRef.current;
            const highlightedElement = listElement.children[highlightedIndex];
            if (highlightedElement) {
                const elementTop = highlightedElement.offsetTop;
                const elementBottom = elementTop + highlightedElement.offsetHeight;
                const scrollTop = listElement.scrollTop;
                const scrollBottom = scrollTop + listElement.clientHeight;

                if (elementTop < scrollTop) {
                    listElement.scrollTop = elementTop;
                } else if (elementBottom > scrollBottom) {
                    listElement.scrollTop = elementBottom - listElement.clientHeight;
                }
            }
        }
    }, [highlightedIndex, isOpen]);

    const handleKeyDown = (e) => {
        if (!isOpen) {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                e.preventDefault();
                setIsOpen(true);
            }
            return;
        }

        const maxIndex = onAddNew ? filteredOptions.length : filteredOptions.length - 1;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex(prev => prev < maxIndex ? prev + 1 : prev);
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
                break;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex === filteredOptions.length && onAddNew) {
                    setIsOpen(false);
                    onAddNew(searchTerm);
                } else if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
                    selectOption(filteredOptions[highlightedIndex]);
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsOpen(false);
                break;
            case 'Tab':
                setIsOpen(false);
                break;
            default:
                break;
        }
    };

    const selectOption = (option) => {
        onChange(option.value);
        setIsOpen(false);
        setSearchTerm("");

        // Find next input in DOM and focus it for speed entry
        if (containerRef.current) {
            const row = containerRef.current.closest('tr');
            if (row) {
                const qtyInput = row.querySelector('input[type="number"]');
                if (qtyInput) {
                    setTimeout(() => qtyInput.focus(), 50);
                }
            }
        }
    };

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            {/* Trigger / Selected State */}
            <div
                className={`flex items-center justify-between w-full h-[36px] bg-transparent hover:bg-slate-50 border border-transparent hover:border-slate-200 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 rounded py-1 pl-3 pr-2 shadow-sm transition-all cursor-text ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => !disabled && setIsOpen(true)}
                tabIndex={disabled ? -1 : 0}
                onKeyDown={disabled ? undefined : handleKeyDown}
            >
                {!isOpen ? (
                    <div className="flex-1 truncate text-[13px] text-slate-800 font-medium">
                        {selectedOption ? selectedOption.label : <span className="text-slate-400 font-normal">{placeholder}</span>}
                    </div>
                ) : (
                    <input
                        ref={inputRef}
                        type="text"
                        className="flex-1 w-full bg-transparent border-none outline-none text-[13px] text-slate-900 p-0 focus:ring-0"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setHighlightedIndex(0);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                    />
                )}

                <div className="flex-shrink-0 ml-2 text-slate-400">
                    <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-indigo-500' : ''}`} />
                </div>
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute z-50 w-[300px] mt-1 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <ul
                        ref={listRef}
                        className="max-h-60 overflow-y-auto custom-scrollbar focus:outline-none"
                        role="listbox"
                    >
                        {filteredOptions.length === 0 ? (
                            <li className="p-4 text-center text-[13px] text-slate-500">
                                No products found.
                            </li>
                        ) : (
                            filteredOptions.map((opt, index) => (
                                <li
                                    key={opt.value}
                                    role="option"
                                    aria-selected={highlightedIndex === index}
                                    className={`px-3 py-2 cursor-pointer text-[13px] transition-colors border-b border-slate-50 last:border-0 ${highlightedIndex === index
                                            ? 'bg-indigo-50 text-indigo-700 font-medium'
                                            : 'text-slate-700 hover:bg-slate-50'
                                        }`}
                                    onClick={() => selectOption(opt)}
                                    onMouseEnter={() => setHighlightedIndex(index)}
                                >
                                    {renderOption ? renderOption(opt) : opt.label}
                                </li>
                            ))
                        )}

                        {onAddNew && (
                            <li
                                role="option"
                                aria-selected={highlightedIndex === filteredOptions.length}
                                className={`px-3 py-2.5 cursor-pointer text-[13px] font-medium flex items-center border-t border-slate-100 ${highlightedIndex === filteredOptions.length
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'
                                    }`}
                                onClick={() => {
                                    setIsOpen(false);
                                    onAddNew(searchTerm);
                                }}
                                onMouseEnter={() => setHighlightedIndex(filteredOptions.length)}
                            >
                                <Plus size={14} className="mr-2" />
                                {addNewLabel} {searchTerm && `"${searchTerm}"`}
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default SearchableSelect;
