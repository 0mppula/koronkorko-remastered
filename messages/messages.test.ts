import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { defaultLocale, locales } from '@/constants/data';

const messagesDir = path.dirname(fileURLToPath(import.meta.url));

const readNamespaceFiles = (locale: string) =>
	readdirSync(path.join(messagesDir, locale))
		.filter((file) => file.endsWith('.json'))
		.sort();

const readMessages = (locale: string, file: string): unknown =>
	JSON.parse(readFileSync(path.join(messagesDir, locale, file), 'utf8'));

const flatten = (value: unknown, prefix = ''): Record<string, unknown> => {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		return { [prefix]: value };
	}

	return Object.entries(value).reduce<Record<string, unknown>>(
		(result, [key, child]) => ({
			...result,
			...flatten(child, prefix ? `${prefix}.${key}` : key),
		}),
		{}
	);
};

// Argument names of an ICU message, including those inside plural/select branches.
// Apostrophe quoting ('{') isn't supported; messages don't use it.
const parseIcuArguments = (message: string): string[] => {
	const names = new Set<string>();
	let index = 0;

	const readUntil = (stops: string) => {
		const start = index;

		while (index < message.length && !stops.includes(message[index])) index++;

		if (index >= message.length) throw new Error(`Missing "}" in "${message}"`);

		return message.slice(start, index).trim();
	};

	const readArgument = () => {
		const name = readUntil(',}');

		if (!/^\w+$/.test(name)) throw new Error(`Invalid argument "${name}" in "${message}"`);

		names.add(name);

		if (message[index++] === '}') return;

		const type = readUntil(',}');

		if (message[index++] === '}') return;

		if (!['plural', 'select', 'selectordinal'].includes(type)) {
			readUntil('}');
			index++;
			return;
		}

		while (true) {
			while (/\s/.test(message[index] ?? '')) index++;

			if (message[index] === '}') {
				index++;
				return;
			}

			const selector = readUntil('{}');

			if (!selector || message[index] !== '{') {
				throw new Error(`Invalid branch in "${message}"`);
			}

			index++;
			readText(true);
			index++;
		}
	};

	const readText = (nested: boolean) => {
		while (index < message.length) {
			const char = message[index];

			if (char === '}') {
				if (nested) return;

				throw new Error(`Unexpected "}" in "${message}"`);
			}

			index++;

			if (char === '{') readArgument();
		}

		if (nested) throw new Error(`Missing "}" in "${message}"`);
	};

	readText(false);

	return Array.from(names).sort();
};

const parseTags = (message: string) =>
	Array.from(new Set(message.match(/<\/?[A-Za-z]\w*>/g) ?? [])).sort();

describe('parseIcuArguments', () => {
	it.each([
		['Save', []],
		["Can't save", []],
		['Saves left {count}', ['count']],
		['{ count } of {total}', ['count', 'total']],
		['{value, number, ::percent}', ['value']],
		['{count, plural, =0 {None} one {# item for {name}} other {# items}}', ['count', 'name']],
		['{side, select, left {Left} other {Right}} wind {speed}', ['side', 'speed']],
	])('reads the arguments of "%s"', (message, expected) => {
		expect(parseIcuArguments(message)).toEqual(expected);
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
		expect(() => parseIcuArguments(message)).toThrow();
	});
});

describe('infoPrivacy', () => {
	it.each(locales)('%s has no placeholder such as [COMPANY] left', (locale) => {
		const messages = flatten(readMessages(locale, 'infoPrivacy.json'));
		const placeholders = Object.entries(messages)
			.filter(([, value]) => /\[\s*\p{Lu}/u.test(String(value)))
			.map(([key]) => key);

		expect(placeholders).toEqual([]);
	});
});

describe('message files', () => {
	const namespaceFiles = readNamespaceFiles(defaultLocale);

	it('have one folder per locale', () => {
		const folders = readdirSync(messagesDir, { withFileTypes: true })
			.filter((entry) => entry.isDirectory())
			.map((entry) => entry.name)
			.sort();

		expect(folders).toEqual([...locales].sort());
	});

	it.each(locales)('%s has the same namespace files as en', (locale) => {
		expect(readNamespaceFiles(locale)).toEqual(namespaceFiles);
	});

	describe.each(locales.flatMap((locale) => namespaceFiles.map((file) => [locale, file])))(
		'%s/%s',
		(locale, file) => {
			const load = () => ({
				en: flatten(readMessages(defaultLocale, file)),
				messages: flatten(readMessages(locale, file)),
			});

			it('has the same keys as en', () => {
				const { en, messages } = load();

				expect(Object.keys(messages).sort()).toEqual(Object.keys(en).sort());
			});

			it('has only non-empty strings', () => {
				const { messages } = load();
				const invalidKeys = Object.entries(messages)
					.filter(([, value]) => typeof value !== 'string' || value.trim() === '')
					.map(([key]) => key);

				expect(invalidKeys).toEqual([]);
			});

			it('uses the same ICU arguments and rich-text tags as en', () => {
				const { en, messages } = load();
				const mismatches = Object.keys(en)
					.filter((key) => typeof messages[key] === 'string')
					.filter((key) => {
						const source = String(en[key]);
						const translation = String(messages[key]);

						return (
							parseIcuArguments(translation).join() !==
								parseIcuArguments(source).join() ||
							parseTags(translation).join() !== parseTags(source).join()
						);
					});

				expect(mismatches).toEqual([]);
			});
		}
	);
});
