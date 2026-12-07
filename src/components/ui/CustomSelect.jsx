import PropTypes from "prop-types";
import { useEffect, useId, useRef, useState } from "react";

// Touch-friendly replacement for <select>. The list expands inline (not as a
// floating popup) so it isn't clipped inside scrolling modals, and it has no
// font-size quirks that make iOS zoom the page on focus.
//
// options: array of strings or { value, label }
// placeholder: optional label for an empty-value first option
// onChange: called with the selected value (string), not an event
export const CustomSelect = ({
	id,
	value,
	onChange,
	options,
	placeholder,
	className = "",
	ariaLabel,
}) => {
	const [open, setOpen] = useState(false);
	const reactId = useId();
	const listId = `${id || reactId}-listbox`;
	const triggerRef = useRef(null);
	const optionRefs = useRef([]);
	const wrapperRef = useRef(null);

	const normalized = options.map((option) =>
		typeof option === "string" ? { value: option, label: option } : option
	);
	const all =
		placeholder !== undefined && placeholder !== null
			? [{ value: "", label: placeholder }, ...normalized]
			: normalized;
	const selectedIndex = all.findIndex((opt) => opt.value === (value ?? ""));
	const selectedLabel = all[selectedIndex]?.label ?? placeholder ?? "";
	const showingPlaceholder = selectedIndex < 0 || all[selectedIndex].value === "";

	// When the list opens, move focus to the current choice so keyboard users can act immediately.
	useEffect(() => {
		if (open) {
			optionRefs.current[Math.max(selectedIndex, 0)]?.focus();
		}
	}, [open, selectedIndex]);

	const close = (returnFocus = true) => {
		setOpen(false);
		if (returnFocus) triggerRef.current?.focus();
	};

	const choose = (opt) => {
		onChange(opt.value);
		close();
	};

	const onTriggerKeyDown = (e) => {
		if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
			e.preventDefault();
			setOpen(true);
		}
	};

	const onOptionKeyDown = (e, index) => {
		switch (e.key) {
			case "ArrowDown":
				e.preventDefault();
				optionRefs.current[Math.min(index + 1, all.length - 1)]?.focus();
				break;
			case "ArrowUp":
				e.preventDefault();
				optionRefs.current[Math.max(index - 1, 0)]?.focus();
				break;
			case "Home":
				e.preventDefault();
				optionRefs.current[0]?.focus();
				break;
			case "End":
				e.preventDefault();
				optionRefs.current[all.length - 1]?.focus();
				break;
			case "Enter":
			case " ":
				e.preventDefault();
				choose(all[index]);
				break;
			case "Escape":
				e.preventDefault();
				close();
				break;
			case "Tab":
				close(false);
				break;
			default:
				break;
		}
	};

	// Close when focus leaves the control (tapping elsewhere on touch screens).
	const onBlur = (e) => {
		if (!wrapperRef.current?.contains(e.relatedTarget)) {
			setOpen(false);
		}
	};

	return (
		<div
			ref={wrapperRef}
			className={`custom-select ${className}`.trim()}
			onBlur={onBlur}>
			<button
				type="button"
				id={id}
				ref={triggerRef}
				className="custom-select-trigger"
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-controls={listId}
				aria-label={ariaLabel}
				onClick={() => setOpen((prev) => !prev)}
				onKeyDown={onTriggerKeyDown}>
				<span className={showingPlaceholder ? "custom-select-placeholder" : ""}>
					{selectedLabel}
				</span>
				<span className="custom-select-chevron" aria-hidden="true">
					{open ? "▴" : "▾"}
				</span>
			</button>
			{open && (
				<ul
					id={listId}
					role="listbox"
					className="custom-select-list"
					aria-labelledby={id}>
					{all.map((opt, index) => {
						const selected = index === selectedIndex;
						return (
							<li
								key={`${opt.value}-${index}`}
								role="option"
								aria-selected={selected}
								tabIndex={-1}
								ref={(el) => {
									optionRefs.current[index] = el;
								}}
								className={`custom-select-option${selected ? " is-selected" : ""}${
									opt.value === "" ? " is-placeholder" : ""
								}`}
								onClick={() => choose(opt)}
								onKeyDown={(e) => onOptionKeyDown(e, index)}>
								{opt.label}
							</li>
						);
					})}
				</ul>
			)}
		</div>
	);
};

CustomSelect.propTypes = {
	id: PropTypes.string,
	value: PropTypes.string,
	onChange: PropTypes.func.isRequired,
	options: PropTypes.arrayOf(
		PropTypes.oneOfType([
			PropTypes.string,
			PropTypes.shape({
				value: PropTypes.string.isRequired,
				label: PropTypes.string,
			}),
		])
	).isRequired,
	placeholder: PropTypes.string,
	className: PropTypes.string,
	ariaLabel: PropTypes.string,
};
