import type { Locale } from '@/constants/data';

// Checks that compare a translated message with its English one, for messages/messages.test.ts.

type IcuType = 'plural' | 'select' | 'selectordinal';

interface MessageArgument {
	name: string;
	// Only plural, select and selectordinal have branches.
	type?: IcuType;
	branches: Record<string, MessagePart[]>;
}

type MessagePart = string | MessageArgument;

const isIcuType = (type: string): type is IcuType =>
	['plural', 'select', 'selectordinal'].includes(type);

// Reads an ICU message. Apostrophe quoting ('{') isn't supported; messages don't use it.
export const parseMessage = (message: string): MessagePart[] => {
	let index = 0;

	const readUntil = (stops: string) => {
		const start = index;

		while (index < message.length && !stops.includes(message[index])) index++;

		if (index >= message.length) throw new Error(`Missing "}" in "${message}"`);

		return message.slice(start, index).trim();
	};

	const readArgument = (): MessageArgument => {
		const name = readUntil(',}');

		if (!/^\w+$/.test(name)) throw new Error(`Invalid argument "${name}" in "${message}"`);

		if (message[index++] === '}') return { name, branches: {} };

		const type = readUntil(',}');

		if (message[index++] === '}') return { name, branches: {} };

		if (!isIcuType(type)) {
			readUntil('}');
			index++;
			return { name, branches: {} };
		}

		const branches: Record<string, MessagePart[]> = {};

		while (true) {
			while (/\s/.test(message[index] ?? '')) index++;

			if (message[index] === '}') {
				index++;
				return { name, type, branches };
			}

			const selector = readUntil('{}');

			if (!selector || message[index] !== '{') {
				throw new Error(`Invalid branch in "${message}"`);
			}

			index++;
			branches[selector] = readParts(true);
			index++;
		}
	};

	const readParts = (nested: boolean): MessagePart[] => {
		const parts: MessagePart[] = [];
		let text = '';

		while (index < message.length) {
			const char = message[index];

			if (char === '}') {
				if (!nested) throw new Error(`Unexpected "}" in "${message}"`);

				return [...parts, text];
			}

			index++;

			if (char === '{') {
				parts.push(text, readArgument());
				text = '';
			} else {
				text += char;
			}
		}

		if (nested) throw new Error(`Missing "}" in "${message}"`);

		return [...parts, text];
	};

	return readParts(false);
};

// Every argument of a message, including those inside plural and select branches.
const getArguments = (parts: MessagePart[]): MessageArgument[] =>
	parts.flatMap((part) =>
		typeof part === 'string'
			? []
			: [part, ...Object.values(part.branches).flatMap((branch) => getArguments(branch))]
	);

export const getArgumentNames = (message: string) =>
	Array.from(new Set(getArguments(parseMessage(message)).map(({ name }) => name))).sort();

const TAG = /<\/?[A-Za-z]\w*>/g;

export const getTags = (message: string) => Array.from(new Set(message.match(TAG) ?? [])).sort();

type Choices = Record<string, string>;

// The text without arguments and tags. `choices` picks a branch for each plural and select; a
// language without the chosen form uses `other`, as next-intl does.
const getText = (parts: MessagePart[], choices: Choices): string =>
	parts
		.map((part) => {
			if (typeof part === 'string') return part.replace(TAG, ' ');
			if (!part.type) return ' ';

			const branch = part.branches[choices[part.name]] ?? part.branches.other ?? [];
			const text = getText(branch, choices);

			// `#` is the number of a plural, so it is an argument too.
			return part.type === 'select' ? text : text.replace(/#/g, ' ');
		})
		.join('');

// Every combination of branches that either message has.
const getChoices = (messages: MessagePart[][]): Choices[] => {
	const selectors: Record<string, Set<string>> = {};

	messages.flatMap(getArguments).forEach(({ name, branches }) => {
		Object.keys(branches).forEach((selector) => {
			(selectors[name] ??= new Set()).add(selector);
		});
	});

	return Object.entries(selectors).reduce<Choices[]>(
		(result, [name, values]) =>
			result.flatMap((choices) =>
				Array.from(values, (value) => ({ ...choices, [name]: value }))
			),
		[{}]
	);
};

const findAll = (text: string, pattern: RegExp): string[] => text.match(pattern) ?? [];

// Numbers as they are written: `1,852` and `1.852` differ. Digits inside a word (E6B) count too.
export const getNumbers = (text: string) => findAll(text, /\d+(?:[.,]\d+)*/g);

// A slash counts only as a division: next to a digit or a parenthesis. In "P/E" or "N/A" it is
// punctuation that a translation may write in another way.
export const getSymbols = (text: string) =>
	findAll(text, /[=×÷√≈≤≥±°%^−+<>*²³|]|(?<=[\d)]\s?)\/|\/(?=\s?[\d(])/g);

// A word ends where Latin letters and digits end. Chinese and Arabic letters may touch a unit.
const WORD_START = '(?<![\\p{Script=Latin}\\d])';
const WORD_END = '(?![\\p{Script=Latin}\\d])';

// The number may touch its unit (`10kt`), so only a letter before it matters.
const unitPattern = new RegExp(
	`(?<!\\p{Script=Latin})(?:kt|NM|ft|hPa|inHg|fpm|km|mph|bpm|kcal|lb|kg|mm|cm|°[CF]|HRmax)${WORD_END}`,
	'gu'
);

// Short units can also be words or variables, so they count only after a number or a slash.
const shortUnitPattern = new RegExp(
	`(?<=\\d\\s?|/)(?:m|s|h|min|in|mi|L|W|G)${WORD_END}|(?<=min/)mile${WORD_END}`,
	'gu'
);

// Words with at least two capitals, such as TAS, 1RM and E6B. New ones need no list.
const abbreviationPattern = new RegExp(
	`${WORD_START}(?=(?:\\d*[A-Z]){2})[A-Z\\d]+(?=s?${WORD_END})`,
	'gu'
);

// Finnish and Swedish inflect names (Epleyn, Karvosen), so only the beginning counts.
const namePattern = new RegExp(`${WORD_START}(?:Epley|Brzycki|Tanaka|Karvo(?=[ns]))`, 'gu');

export const getUnits = (text: string) =>
	[unitPattern, shortUnitPattern, abbreviationPattern, namePattern].flatMap((pattern) =>
		findAll(text, pattern)
	);

export interface MessageDifference {
	// What the English text has and the translation doesn't, and the other way round.
	missing: string[];
	extra: string[];
}

const getComparedParts = (text: string) => [
	...getNumbers(text),
	...getSymbols(text),
	...getUnits(text),
];

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const subtract = (values: string[], others: string[]) => {
	const rest = [...others];

	return values
		.filter((value) => {
			const index = rest.indexOf(value);

			if (index === -1) return true;

			rest.splice(index, 1);
			return false;
		})
		.sort();
};

// Numbers, symbols and units that the two messages don't share. The order doesn't matter. A plural
// can have one difference for each of its branches.
export const getDifferences = (source: string, translation: string): MessageDifference[] => {
	const sourceParts = parseMessage(source);
	const translationParts = parseMessage(translation);

	const differences = getChoices([sourceParts, translationParts]).map((choices) => {
		const expected = getComparedParts(getText(sourceParts, choices));
		const found = getComparedParts(getText(translationParts, choices));

		return { missing: subtract(expected, found), extra: subtract(found, expected) };
	});

	return differences.filter(
		(difference, index) =>
			difference.missing.length + difference.extra.length > 0 &&
			differences.findIndex((other) => isSame(other, difference)) === index
	);
};

export interface MessageException extends MessageDifference {
	locales: Locale[];
	// `<namespace>.<key>`
	key: string;
	reason: string;
}

export type FoundDifference = MessageDifference & { locale: Locale; key: string };

// An exception allows exactly the difference it names. `unexpected` are differences without one,
// `stale` exceptions that no text needs any more.
export const applyExceptions = (found: FoundDifference[], exceptions: MessageException[]) => {
	const allowed: FoundDifference[] = exceptions.flatMap(({ locales, key, missing, extra }) =>
		locales.map((locale) => ({ locale, key, missing, extra }))
	);
	const pick = ({ locale, key, missing, extra }: FoundDifference): FoundDifference => ({
		locale,
		key,
		missing: [...missing].sort(),
		extra: [...extra].sort(),
	});
	const without = (values: FoundDifference[], others: FoundDifference[]) =>
		values.map(pick).filter((value) => !others.some((other) => isSame(pick(other), value)));

	return { unexpected: without(found, allowed), stale: without(allowed, found) };
};

// Forms that a language uses for whole numbers. Forms that start later, such as the Spanish `many`
// from a million on, aren't required; `other` always is.
const getPluralForms = (locale: string, type: Intl.PluralRuleType) => {
	const rules = new Intl.PluralRules(locale, { type });
	const forms = Array.from({ length: 1001 }, (_, number) => rules.select(number));

	return Array.from(new Set<string>([...forms, 'other'])).sort();
};

// Plurals whose forms aren't the ones of the language, as `{count}: one, other`. `=0` may be added.
export const getPluralProblems = (message: string, locale: string) =>
	getArguments(parseMessage(message)).flatMap(({ name, type, branches }) => {
		if (type !== 'plural' && type !== 'selectordinal') return [];

		const forms = Object.keys(branches)
			.filter((selector) => !/^=\d+$/.test(selector))
			.sort();
		const expected = getPluralForms(locale, type === 'plural' ? 'cardinal' : 'ordinal');

		return isSame(forms, expected)
			? []
			: [`{${name}}: ${forms.join(', ')} instead of ${expected.join(', ')}`];
	});

// Digits of other scripts, such as Arabic (٣) and full-width (３) ones. Every language writes 0–9.
export const getForeignDigits = (message: string) =>
	findAll(message, /\p{Nd}/gu).filter((digit) => !/[0-9]/.test(digit));

// Characters that can't be seen: soft hyphen, zero-width and direction characters, byte order mark.
// A non-breaking space is allowed.
export const getInvisibleCharacters = (message: string) =>
	findAll(message, /[\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g).map(
		(char) => `U+${char.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`
	);

// A text of three words or more that is still the English one.
export const isLeftoverEnglish = (source: string, translation: string) =>
	source === translation &&
	findAll(getText(parseMessage(source), {}), /\p{L}[\p{L}'’-]*/gu).length >= 3;
