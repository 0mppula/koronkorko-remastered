import { type CalculatorCategory, calculatorCategories } from '@/constants/calculators';

export type CalculatorCategoryFilter = CalculatorCategory | 'all';

interface FilterableCalculator {
	name: string;
	description: string;
	category: CalculatorCategory;
	englishName?: string;
}

// Case- and accent-insensitive, so "paa" matches "pää".
const foldText = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();

export const parseCategory = (value?: string | null): CalculatorCategoryFilter =>
	calculatorCategories.find((c) => c.value === value)?.value ?? 'all';

export const filterCalculators = <T extends FilterableCalculator>(
	list: readonly T[],
	query: string,
	category: CalculatorCategoryFilter
): T[] => {
	const foldedQuery = foldText(query);

	return list.filter(
		(c) =>
			(category === 'all' || c.category === category) &&
			(foldText(c.name).includes(foldedQuery) ||
				foldText(c.description).includes(foldedQuery) ||
				(c.englishName !== undefined && foldText(c.englishName).includes(foldedQuery)))
	);
};

export const splitHighlight = (content: string, query: string) => {
	const foldedQuery = foldText(query);

	if (!foldedQuery) return [{ text: content, match: false }];

	const text = content.normalize('NFC');
	let foldedText = '';
	// Where in text the character of each folded one is; a combining mark folds to nothing.
	const positions: { start: number; end: number }[] = [];
	let end = 0;

	// Whole characters: a rare Chinese one has two places in a string.
	for (const character of Array.from(text)) {
		const folded = foldText(character);
		const position = { start: end, end: end + character.length };

		foldedText += folded;
		for (let i = 0; i < folded.length; i++) positions.push(position);
		end = position.end;
	}

	const parts: { text: string; match: boolean }[] = [];
	let start = 0;
	let index = foldedText.indexOf(foldedQuery);

	while (index !== -1) {
		const matchStart = positions[index].start;
		const matchEnd = positions[index + foldedQuery.length - 1].end;

		parts.push(
			{ text: text.slice(start, matchStart), match: false },
			{ text: text.slice(matchStart, matchEnd), match: true }
		);
		start = matchEnd;
		index = foldedText.indexOf(foldedQuery, index + foldedQuery.length);
	}

	parts.push({ text: text.slice(start), match: false });

	return parts.filter((part) => part.text);
};

export const buildFilterSearchParams = (
	current: string,
	{ q, category }: { q: string; category: CalculatorCategoryFilter }
) => {
	const params = new URLSearchParams(current);

	if (q) {
		params.set('q', q);
	} else {
		params.delete('q');
	}

	if (category !== 'all') {
		params.set('category', category);
	} else {
		params.delete('category');
	}

	return params.toString();
};
