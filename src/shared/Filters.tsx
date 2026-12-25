import { useEffect, useRef, useState } from "react";
import { MenuItem, TextField } from "@mui/material";

const debounceMs = 500;
const filterSx = { width: { xs: "100%", sm: 180 } };

type FilterProps = { label: string; value: string; onChange: (value: string) => void };

export const TextFilter = ({ label, value, onChange }: FilterProps) => {
	const [text, setText] = useState(value);
	const timer = useRef<number | undefined>(undefined);
	const committed = useRef(value);

	// Follow changes that come from outside, such as the back button.
	useEffect(() => {
		if (value !== committed.current) {
			window.clearTimeout(timer.current);
			committed.current = value;
			setText(value);
		}
	}, [value]);

	useEffect(() => () => window.clearTimeout(timer.current), []);

	return (
		<TextField
			label={label}
			value={text}
			autoComplete="off"
			sx={filterSx}
			onChange={(event) => {
				const next = event.target.value;
				setText(next);
				window.clearTimeout(timer.current);
				timer.current = window.setTimeout(() => {
					committed.current = next;
					onChange(next);
				}, debounceMs);
			}}
		/>
	);
};

export const SelectFilter = ({ label, value, onChange, choices, emptyText = "" }: FilterProps & { choices: { id: string; name: string }[]; emptyText?: string }) => (
	<TextField select label={label} value={choices.some((choice) => choice.id === value) ? value : ""} sx={filterSx} onChange={(event) => onChange(event.target.value)}>
		<MenuItem value="">{emptyText === "" ? <>&nbsp;</> : emptyText}</MenuItem>
		{choices.map((choice) => (
			<MenuItem key={choice.id} value={choice.id}>
				{choice.name}
			</MenuItem>
		))}
	</TextField>
);
