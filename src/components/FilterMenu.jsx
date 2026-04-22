import { useEffect, useRef, useState } from "react";

const OPTIONS = [
  { label: "Draft", value: "draft" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
];

export default function FilterMenu({ selectedStatuses, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const buttonLabel =
    selectedStatuses.length === 0
      ? "Filter"
      : `Filter (${selectedStatuses.length})`;

  return (
    <div className="filter-menu" ref={wrapperRef}>
      <button
        type="button"
        className="filter-menu__button"
        onClick={() => setOpen((currentOpen) => !currentOpen)}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <span>{buttonLabel}</span>
        <svg viewBox="0 0 12 8" aria-hidden="true">
          <path
            d="m1 1 5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <div className="filter-menu__panel" role="menu" aria-label="Invoice status filters">
          {OPTIONS.map((option) => {
            const checked = selectedStatuses.includes(option.value);

            return (
              <label key={option.value} className="filter-option">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onChange(option.value)}
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
