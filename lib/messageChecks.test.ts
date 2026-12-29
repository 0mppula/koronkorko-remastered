import { describe, expect, it } from 'vitest';

import {
	applyExceptions,
	type FoundDifference,
	getArgumentNames,
	getDifferences,
	getForeignDigits,
	getInvisibleCharacters,
	getNumbers,
	getPluralProblems,
	getSymbols,
	getTags,
	getUnits,
	isLeftoverEnglish,
	type MessageException,
} from '@/lib/messageChecks';

describe('getArgumentNames', () => {
	it.each([
		['Save', []],
		["Can't save", []],
		['Saves left {count}', ['count']],
		['{ count } of {total}', ['count', 'total']],
		['{value, number, ::percent}', ['value']],
		['{count, plural, =0 {None} one {# item for {name}} other {# items}}', ['count', 'name']],
		['{side, select, left {Left} other {Right}} wind {speed}', ['side', 'speed']],
	])('reads the arguments of "%s"', (message, expected) => {
		expect(getArgumentNames(message)).toEqual(expected);
	});

	it.each([
		'Saves {count',
		'Saves count}',
		'{count, plural, one {#}',
		'{count, plural, one {#} other {#}',
		'{count, plural, {#}}',
		'{}',
		'{two words}',
	])('throws on the invalid message "%s"', (message) => {
		expect(() => getArgumentNames(message)).toThrow();
	});
});

describe('getTags', () => {
	it('finds each tag once', () => {
		expect(getTags('<b>1</b> and <b>2</b> at <link>home</link>')).toEqual([
			'</b>',
			'</link>',
			'<b>',
			'<link>',
		]);
	});
});

describe('getNumbers', () => {
	it.each([
		['1 NM = 1,852 m exactly', ['1', '1,852']],
		['0.95–1.0', ['0.95', '1.0']],
		['At 5,000 ft, or 10.', ['5,000', '10']],
		['FAA-H-8083-25C and E6B', ['8083', '25', '6']],
		['No numbers', []],
	])('reads the numbers of "%s"', (text, expected) => {
		expect(getNumbers(text)).toEqual(expected);
	});
});

describe('getSymbols', () => {
	it.each([
		['°C = 5/9 × (°F − 32)', ['°', '=', '/', '×', '°', '−']],
		['TAS = CAS × √(ρ₀ / ρ)', ['=', '×', '√']],
		['CAS² / 7592', ['²', '/']],
		['(a + b) / c', ['+', '/']],
		['P/E, N/A, km/h', []],
		['50% ≈ 0.5 ± 0.1', ['%', '≈', '±']],
	])('reads the symbols of "%s"', (text, expected) => {
		expect(getSymbols(text)).toEqual(expected);
	});
});

describe('getUnits', () => {
	it.each([
		['10 kt at 5,000 ft', ['kt', 'ft']],
		['20 °C or 68 °F', ['°C', '°F']],
		['1,852 m in 2 h', ['m', 'h']],
		['8:03 min/mile', ['min', 'mile']],
		['1 kcal/kg/h', ['kcal', 'kg', 'h']],
		['TAS, QNH and E6B', ['TAS', 'QNH', 'E6B']],
		['The mass m of a mile', []],
		['A ftp server for Mach 1', []],
	])('reads the units of "%s"', (text, expected) => {
		expect(getUnits(text)).toEqual(expected);
	});

	it('reads the plural of an abbreviation as the abbreviation', () => {
		expect(getUnits('8 METs')).toEqual(['MET']);
		expect(getUnits('MET:n ja TAS-arvo')).toEqual(['MET', 'TAS']);
	});

	it('finds a unit that touches Chinese or Arabic letters', () => {
		expect(getUnits('风速为10kt的侧风')).toEqual(['kt']);
		expect(getUnits('وTAS')).toEqual(['TAS']);
	});

	it.each([
		['Epley formula', 'Epleyn kaava'],
		['Brzycki formula', 'Brzyckis formel'],
		['Karvonen method', 'Karvosen menetelmä'],
		['Karvonen method', 'Karvonens metod'],
	])('finds the name of "%s" in "%s"', (source, translation) => {
		expect(getUnits(source)).toHaveLength(1);
		expect(getUnits(translation)).toEqual(getUnits(source));
	});

	it('finds a name only at the beginning of a word', () => {
		expect(getUnits('McEpley')).toEqual([]);
	});
});

describe('getDifferences', () => {
	it.each([
		['A wind of 10 kt', '10 kt:n tuuli'],
		['From 5 to 10 ft', '10 ft, ennen 5'],
		['Epley formula', 'Epleyn kaava'],
		['{speed} kt <b>TAS</b>', '<b>TAS</b> {speed} kt'],
		['{count, plural, one {# item} other {# items}}', '{count, plural, other {# 项}}'],
		[
			'{count, plural, one {# item} other {# items}}',
			'{count, plural, zero {لا} one {واحد} two {اثنان} few {# ع} many {# ع} other {# ع}}',
		],
	])('finds none between "%s" and "%s"', (source, translation) => {
		expect(getDifferences(source, translation)).toEqual([]);
	});

	it.each([
		['10 kt', '100 kt', ['10'], ['100']],
		['1,852 m', '1.852 m', ['1,852'], ['1.852']],
		['2 and 2', '2', ['2'], []],
		['3 kt', '٣ kt', ['3'], []],
		['°C = 5/9 × (°F − 32)', '°C = 5/9 (°F − 32)', ['×'], []],
		['50%', '50 ％', ['%'], []],
		['10 kt', '10 solmua', ['kt'], []],
		['TAS', 'CAS', ['TAS'], ['CAS']],
		['Epley formula', 'Brzyckin kaava', ['Epley'], ['Brzycki']],
		['half of 10 kt', '1/2 × 10 kt', [], ['/', '1', '2', '×']],
	])('finds what differs between "%s" and "%s"', (source, translation, missing, extra) => {
		expect(getDifferences(source, translation)).toEqual([{ missing, extra }]);
	});

	it('compares the branches of a plural one by one', () => {
		expect(
			getDifferences(
				'{count, plural, one {1 kt} other {2 kt}}',
				'{count, plural, one {2 kt} other {1 kt}}'
			)
		).toEqual([
			{ missing: ['1'], extra: ['2'] },
			{ missing: ['2'], extra: ['1'] },
		]);
	});

	it('reports a difference that every branch has once', () => {
		expect(
			getDifferences(
				'{count, plural, one {# item} other {# items}} of 10',
				'{count, plural, one {# kohde} other {# kohdetta}}, 20'
			)
		).toEqual([{ missing: ['10'], extra: ['20'] }]);
	});
});

describe('applyExceptions', () => {
	const difference: FoundDifference = {
		locale: 'fi',
		key: 'finance.quarterly',
		missing: [],
		extra: ['3'],
	};
	const exception: MessageException = {
		locales: ['fi'],
		key: 'finance.quarterly',
		missing: [],
		extra: ['3'],
		reason: 'Finnish has no short word for a quarter',
	};

	it('allows a listed difference', () => {
		expect(applyExceptions([difference], [exception])).toEqual({ unexpected: [], stale: [] });
	});

	it('reports a difference that is not listed', () => {
		expect(applyExceptions([difference], [])).toEqual({ unexpected: [difference], stale: [] });
	});

	it('reports an exception that is no longer needed', () => {
		expect(applyExceptions([], [exception])).toEqual({ unexpected: [], stale: [difference] });
	});

	it('allows only the difference that the exception names', () => {
		const other = { ...difference, extra: ['4'] };

		expect(applyExceptions([other], [exception])).toEqual({
			unexpected: [other],
			stale: [difference],
		});
	});

	it('expects the difference in every language of the exception', () => {
		const forBoth: MessageException = { ...exception, locales: ['fi', 'sv'] };

		expect(applyExceptions([difference], [forBoth])).toEqual({
			unexpected: [],
			stale: [{ ...difference, locale: 'sv' }],
		});
	});
});

describe('getPluralProblems', () => {
	const onlyOther = '{count, plural, other {# x}}';
	const oneOther = '{count, plural, one {# x} other {# x}}';
	const arabic = '{count, plural, zero {x} one {x} two {x} few {# x} many {# x} other {# x}}';

	it.each([
		['en', oneOther],
		['fi', oneOther],
		['sv', oneOther],
		['es', oneOther],
		['zh', onlyOther],
		['ar', arabic],
		['fi', '{count, plural, =0 {none} one {# x} other {# x}}'],
		['en', '{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}'],
		['fi', '{side, select, left {x} other {y}}'],
		['fi', 'No plural'],
	])('accepts in %s "%s"', (locale, message) => {
		expect(getPluralProblems(message, locale)).toEqual([]);
	});

	it.each([
		['fi', onlyOther, ['{count}: other instead of one, other']],
		['zh', oneOther, ['{count}: one, other instead of other']],
		['ar', oneOther, ['{count}: one, other instead of few, many, one, other, two, zero']],
	])('reports wrong forms in %s "%s"', (locale, message, expected) => {
		expect(getPluralProblems(message, locale)).toEqual(expected);
	});

	it('checks a plural inside another branch', () => {
		const message = `{side, select, left {${onlyOther}} other {y}}`;

		expect(getPluralProblems(message, 'fi')).toHaveLength(1);
	});
});

describe('getForeignDigits', () => {
	it.each([
		['٣ kt', ['٣']],
		['３ kt', ['３']],
		['3 kt', []],
	])('reads "%s"', (message, expected) => {
		expect(getForeignDigits(message)).toEqual(expected);
	});
});

describe('getInvisibleCharacters', () => {
	it.each([
		['zero\u200bwidth', ['U+200B']],
		['\u2067direction\u2069', ['U+2067', 'U+2069']],
		['soft\u00adhyphen', ['U+00AD']],
		['\ufeffmark', ['U+FEFF']],
		['15\u00a0% stays', []],
	])('reads "%s"', (message, expected) => {
		expect(getInvisibleCharacters(message)).toEqual(expected);
	});
});

describe('isLeftoverEnglish', () => {
	it.each([
		['Save your calculation', 'Save your calculation', true],
		['Save your calculation', 'Tallenna laskelmasi', false],
		['Bitcoin wallet', 'Bitcoin wallet', false],
		['{speed} <b>from the</b> right', '{speed} <b>from the</b> right', true],
		['{one} {two} {three} kt', '{one} {two} {three} kt', false],
	])('compares "%s" with "%s"', (source, translation, expected) => {
		expect(isLeftoverEnglish(source, translation)).toBe(expected);
	});
});
