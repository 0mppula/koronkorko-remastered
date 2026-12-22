import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { locales } from '@/constants/data';
import { getClientMessages, loadMessages } from '@/i18n/messages';

const messagesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../messages');

describe('loadMessages', () => {
	it.each(locales)('loads every namespace file of %s', async (locale) => {
		const files = readdirSync(path.join(messagesDir, locale)).filter((file) =>
			file.endsWith('.json')
		);
		const expected = Object.fromEntries(
			files.map((file) => [
				path.basename(file, '.json'),
				JSON.parse(readFileSync(path.join(messagesDir, locale, file), 'utf8')),
			])
		);

		expect(await loadMessages(locale)).toEqual(expected);
	});
});

describe('getClientMessages', () => {
	it.each(locales)('keeps every namespace of %s except info*', async (locale) => {
		const messages = await loadMessages(locale);
		const clientMessages = getClientMessages(messages);
		const expected = readdirSync(path.join(messagesDir, locale))
			.filter((file) => file.endsWith('.json'))
			.map((file) => path.basename(file, '.json'))
			.filter((namespace) => !namespace.startsWith('info'))
			.sort();

		expect(Object.keys(clientMessages).sort()).toEqual(expected);
		expect(messages).toMatchObject(clientMessages);
	});
});
