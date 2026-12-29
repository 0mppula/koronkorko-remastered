import { describe, expect, it } from 'vitest';

import { calculatorCategories, calculators } from '@/constants/calculators';
import {
	buildFilterSearchParams,
	filterCalculators,
	parseCategory,
	splitHighlight,
} from '@/lib/filterCalculators';
import enCalculators from '@/messages/en/calculators.json';
import enLanding from '@/messages/en/landing.json';
import esCalculators from '@/messages/es/calculators.json';
import zhCalculators from '@/messages/zh/calculators.json';

const list = [
	{ name: 'Markup Calculator', category: 'finance', description: 'Selling price and cost.' },
	{ name: 'Crosswind Calculator', category: 'aviation', description: 'Wind components.' },
	{ name: 'Wind Triangle Calculator', category: 'aviation', description: 'Heading and speed.' },
	{ name: 'Dividend Yield Calculator', category: 'finance', description: 'Yield of a stock.' },
	{ name: 'One-Rep Max Calculator', category: 'fitness', description: 'Maximum lift.' },
	{ name: 'Percentage Calculator', category: 'everyday', description: 'Share of a number.' },
] as const;

// Example Finnish texts, not the real messages.
const finnishList = [
	{
		name: 'Sivutuulilaskuri',
		englishName: 'Crosswind Calculator',
		category: 'aviation',
		description: 'Tuulen komponentit.',
	},
	{
		name: 'Nykyarvolaskuri',
		englishName: 'Present Value Calculator',
		category: 'finance',
		description: 'Sijoitetun pääoman nykyarvo.',
	},
	{
		name: 'Ykkösmaksimilaskuri',
		englishName: 'One-Rep Max Calculator',
		category: 'fitness',
		description: 'Suurin nosto.',
	},
] as const;

const englishCalculators = calculators.map((calculator) => ({
	...calculator,
	name: enCalculators[calculator.id].name,
	description: enCalculators[calculator.id].description,
}));

const spanishCalculators = calculators.map((calculator) => ({
	...calculator,
	name: esCalculators[calculator.id].name,
	englishName: enCalculators[calculator.id].name,
	description: esCalculators[calculator.id].description,
}));

const chineseCalculators = calculators.map((calculator) => ({
	...calculator,
	name: zhCalculators[calculator.id].name,
	englishName: enCalculators[calculator.id].name,
	description: zhCalculators[calculator.id].description,
}));

const names = (result: readonly { name: string }[]) => result.map((c) => c.name);

describe('parseCategory', () => {
	it('accepts every category', () => {
		for (const category of calculatorCategories) {
			expect(parseCategory(category.value)).toBe(category.value);
		}
	});

	it('falls back to all for unknown, empty or missing values', () => {
		expect(parseCategory('weather')).toBe('all');
		expect(parseCategory('Aviation')).toBe('all');
		expect(parseCategory('')).toBe('all');
		expect(parseCategory(null)).toBe('all');
		expect(parseCategory(undefined)).toBe('all');
	});
});

describe('filterCalculators', () => {
	it('returns every calculator for an empty query and all', () => {
		expect(filterCalculators(list, '', 'all')).toEqual(list);
	});

	it('returns only the finance calculators', () => {
		expect(names(filterCalculators(list, '', 'finance'))).toEqual([
			'Markup Calculator',
			'Dividend Yield Calculator',
		]);
	});

	it('returns only the aviation calculators', () => {
		expect(names(filterCalculators(list, '', 'aviation'))).toEqual([
			'Crosswind Calculator',
			'Wind Triangle Calculator',
		]);
	});

	it('returns only the fitness calculators', () => {
		expect(names(filterCalculators(list, '', 'fitness'))).toEqual(['One-Rep Max Calculator']);
	});

	it('returns only the everyday calculators', () => {
		expect(names(filterCalculators(list, '', 'everyday'))).toEqual(['Percentage Calculator']);
	});

	it('matches the query in the name or description, ignoring case', () => {
		expect(names(filterCalculators(list, 'WIND', 'all'))).toEqual([
			'Crosswind Calculator',
			'Wind Triangle Calculator',
		]);
		expect(names(filterCalculators(list, 'price', 'all'))).toEqual(['Markup Calculator']);
	});

	it('applies the query and the category together', () => {
		expect(names(filterCalculators(list, 'yield', 'finance'))).toEqual([
			'Dividend Yield Calculator',
		]);
		expect(filterCalculators(list, 'yield', 'aviation')).toEqual([]);
		expect(names(filterCalculators(list, 'heading', 'aviation'))).toEqual([
			'Wind Triangle Calculator',
		]);
		expect(names(filterCalculators(list, 'max', 'fitness'))).toEqual([
			'One-Rep Max Calculator',
		]);
		expect(filterCalculators(list, 'max', 'aviation')).toEqual([]);
		expect(names(filterCalculators(list, 'share', 'everyday'))).toEqual([
			'Percentage Calculator',
		]);
		expect(filterCalculators(list, 'share', 'finance')).toEqual([]);
	});

	it('treats an unknown category as all', () => {
		expect(filterCalculators(list, '', parseCategory('weather'))).toEqual(list);
		expect(names(filterCalculators(list, 'wind', parseCategory('weather')))).toEqual([
			'Crosswind Calculator',
			'Wind Triangle Calculator',
		]);
	});

	it('matches regex characters literally', () => {
		expect(filterCalculators(list, '(', 'all')).toEqual([]);
		expect(filterCalculators(list, '.*', 'all')).toEqual([]);
		expect(names(filterCalculators(list, 'cost.', 'all'))).toEqual(['Markup Calculator']);
	});

	it('matches the shown name, the shown description or the English name', () => {
		expect(names(filterCalculators(finnishList, 'sivutuuli', 'all'))).toEqual([
			'Sivutuulilaskuri',
		]);
		expect(names(filterCalculators(finnishList, 'nosto', 'all'))).toEqual([
			'Ykkösmaksimilaskuri',
		]);
		expect(names(filterCalculators(finnishList, 'CROSSWIND', 'all'))).toEqual([
			'Sivutuulilaskuri',
		]);
		expect(names(filterCalculators(finnishList, 'present value', 'all'))).toEqual([
			'Nykyarvolaskuri',
		]);
	});

	it('applies the category to English name matches', () => {
		expect(filterCalculators(finnishList, 'crosswind', 'fitness')).toEqual([]);
		expect(names(filterCalculators(finnishList, 'calculator', 'finance'))).toEqual([
			'Nykyarvolaskuri',
		]);
	});

	it('ignores accents in the text', () => {
		expect(names(filterCalculators(finnishList, 'paa', 'all'))).toEqual(['Nykyarvolaskuri']);
		expect(names(filterCalculators(finnishList, 'ykkosmaksimi', 'all'))).toEqual([
			'Ykkösmaksimilaskuri',
		]);
		expect(
			names(
				filterCalculators(
					[{ name: 'Påslagskalkylator', category: 'finance', description: 'Pris.' }],
					'PASLAG',
					'all'
				)
			)
		).toEqual(['Påslagskalkylator']);
	});

	it('ignores accents in the query', () => {
		expect(names(filterCalculators(list, 'crösswind', 'all'))).toEqual([
			'Crosswind Calculator',
		]);
		expect(names(filterCalculators(finnishList, 'PÄÄ', 'all'))).toEqual(['Nykyarvolaskuri']);
	});

	it('matches decomposed (NFD) queries and texts', () => {
		expect(names(filterCalculators(finnishList, 'pa\u0308a\u0308', 'all'))).toEqual([
			'Nykyarvolaskuri',
		]);
		expect(
			filterCalculators(
				[{ name: 'Ykko\u0308smaksimi', category: 'fitness', description: '' }],
				'ykkös',
				'all'
			)
		).toHaveLength(1);
	});

	it('works with the real calculator list', () => {
		expect(filterCalculators(englishCalculators, '', 'all')).toEqual(englishCalculators);

		for (const category of calculatorCategories) {
			const result = filterCalculators(englishCalculators, '', category.value);

			expect(result.length).toBeGreaterThan(0);
			expect(result.every((c) => c.category === category.value)).toBe(true);
		}
	});

	it.each(['interés compuesto', 'interes compuesto', 'compound interest'])(
		'finds the compound interest calculator in Spanish with "%s"',
		(query) => {
			expect(names(filterCalculators(spanishCalculators, query, 'all'))).toEqual([
				'Calculadora de interés compuesto',
			]);
		}
	);

	// Chinese has no spaces, so a query is often the middle of a longer word.
	it.each([
		['复利', '复利计算器'],
		['利计', '复利计算器'],
		['compound', '复利计算器'],
		['盈率', '市盈率计算器'],
		['crosswind', '侧风计算器'],
		['跑道', '侧风计算器'],
	])('finds "%s" in Chinese', (query, name) => {
		expect(names(filterCalculators(chineseCalculators, query, 'all'))).toEqual([name]);
	});
});

describe('splitHighlight', () => {
	it('returns the whole text unmatched for an empty query', () => {
		expect(splitHighlight('Crosswind Calculator', '')).toEqual([
			{ text: 'Crosswind Calculator', match: false },
		]);
	});

	it('marks every match, ignoring case and keeping the original case', () => {
		expect(splitHighlight('Wind and crosswind', 'WIND')).toEqual([
			{ text: 'Wind', match: true },
			{ text: ' and cross', match: false },
			{ text: 'wind', match: true },
		]);
	});

	it('handles regex characters in the query without throwing', () => {
		expect(splitHighlight('Price (P/E) ratio', '(p/e)')).toEqual([
			{ text: 'Price ', match: false },
			{ text: '(P/E)', match: true },
			{ text: ' ratio', match: false },
		]);
		expect(splitHighlight('Price ratio', '(')).toEqual([{ text: 'Price ratio', match: false }]);
		expect(splitHighlight('a.b', '.')).toEqual([
			{ text: 'a', match: false },
			{ text: '.', match: true },
			{ text: 'b', match: false },
		]);
	});

	it('ignores accents and keeps the original text', () => {
		expect(splitHighlight('Sijoitetun pääoman nykyarvo.', 'paaoman')).toEqual([
			{ text: 'Sijoitetun ', match: false },
			{ text: 'pääoman', match: true },
			{ text: ' nykyarvo.', match: false },
		]);
		expect(splitHighlight('Ykkösmaksimilaskuri', 'KOSMAKS')).toEqual([
			{ text: 'Yk', match: false },
			{ text: 'kösmaks', match: true },
			{ text: 'imilaskuri', match: false },
		]);
		expect(splitHighlight('Crosswind', 'crö')).toEqual([
			{ text: 'Cro', match: true },
			{ text: 'sswind', match: false },
		]);
	});

	it('marks a part of a Chinese word', () => {
		expect(splitHighlight('复利利率计算器', '利率')).toEqual([
			{ text: '复利', match: false },
			{ text: '利率', match: true },
			{ text: '计算器', match: false },
		]);
	});

	// `𠮷` and `𐐀` have two places each in a JavaScript string.
	it('never splits a character', () => {
		expect(splitHighlight('在𠮷野家', '𠮷')).toEqual([
			{ text: '在', match: false },
			{ text: '𠮷', match: true },
			{ text: '野家', match: false },
		]);
		expect(splitHighlight('在𠮷野家', '\ud842')).toEqual([
			{ text: '在', match: false },
			{ text: '𠮷', match: true },
			{ text: '野家', match: false },
		]);
		// Upper and lower case of the same letter.
		expect(splitHighlight('a𐐀b', '𐐨')).toEqual([
			{ text: 'a', match: false },
			{ text: '𐐀', match: true },
			{ text: 'b', match: false },
		]);
	});

	it('highlights decomposed (NFD) text as whole letters', () => {
		expect(splitHighlight('pa\u0308a\u0308oma', 'pää')).toEqual([
			{ text: 'pää', match: true },
			{ text: 'oma', match: false },
		]);
	});
});

describe('buildFilterSearchParams', () => {
	it('writes both the query and the category', () => {
		expect(buildFilterSearchParams('', { q: 'wind', category: 'aviation' })).toBe(
			'q=wind&category=aviation'
		);
	});

	it('removes an empty query and the all category', () => {
		expect(
			buildFilterSearchParams('q=wind&category=aviation', { q: '', category: 'all' })
		).toBe('');
	});

	it('keeps unrelated parameters', () => {
		expect(buildFilterSearchParams('ref=x&q=old', { q: '', category: 'finance' })).toBe(
			'ref=x&category=finance'
		);
	});

	it('includes the pending query when the category changes', () => {
		// The URL still has the query from before the user kept typing.
		expect(buildFilterSearchParams('q=wi', { q: 'wind', category: 'aviation' })).toBe(
			'q=wind&category=aviation'
		);
	});

	it('keeps the selected category when the query changes', () => {
		expect(
			buildFilterSearchParams('category=aviation', { q: 'wind', category: 'aviation' })
		).toBe('category=aviation&q=wind');
	});

	it('encodes the query', () => {
		expect(buildFilterSearchParams('', { q: 'a&b c', category: 'all' })).toBe('q=a%26b+c');
	});
});

// Pages and the landing page look these messages up by calculator id and category value.
describe('calculator messages', () => {
	it('has an English name and description for every calculator and no other', () => {
		const entries = Object.entries(enCalculators).filter(([key]) => key !== 'categories');

		expect(entries.map(([key]) => key).sort()).toEqual(calculators.map((c) => c.id).sort());

		for (const [, entry] of entries) {
			expect(Object.keys(entry).sort()).toEqual(['description', 'name']);
		}
	});

	it('uses the url without -calculator in camelCase as the id', () => {
		for (const { id, url } of calculators) {
			const expected = url
				.replace(/-calculator$/, '')
				.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());

			expect(id).toBe(expected);
		}
	});

	it('has English category labels for every category and no other', () => {
		const values = calculatorCategories.map((c) => c.value).sort();

		expect(Object.keys(enCalculators.categories).sort()).toEqual(values);
		expect(Object.keys(enLanding.categoryCalculator).sort()).toEqual(values);
	});
});
