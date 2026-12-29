import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { defaultLocale, type Locale, locales } from '@/constants/data';
import {
	applyExceptions,
	getArgumentNames,
	getDifferences,
	getForeignDigits,
	getInvisibleCharacters,
	getPluralProblems,
	getTags,
	isLeftoverEnglish,
	type MessageException,
} from '@/lib/messageChecks';

// Differences from the English text that are right. Each names exactly what differs, so the rest of
// the text stays checked, and an exception that no text needs any more fails.
const exceptions: MessageException[] = [
	{
		locales: ['sv', 'es', 'zh'],
		key: 'calculators.oneRepMax.name',
		missing: [],
		extra: ['1', '1RM'],
		reason: '1RM, where English writes "one-rep max"',
	},
	{
		locales: ['fi', 'sv', 'es', 'zh'],
		key: 'calculators.oneRepMax.description',
		missing: [],
		extra: ['1', '1RM'],
		reason: '1RM, where English writes "one-rep max"',
	},
	{
		locales: ['fi', 'sv', 'es', 'zh'],
		key: 'finance.options.contributionAmounts.monthly',
		missing: ['m'],
		extra: [],
		reason: 'The m of English is a month: kk, mån, mes and 月',
	},
	{
		locales: ['fi', 'sv', 'es', 'zh'],
		key: 'finance.options.depositAmounts.monthly',
		missing: ['m'],
		extra: [],
		reason: 'The m of English is a month: kk, mån, mes and 月',
	},
	{
		locales: ['fi'],
		key: 'finance.options.contributionAmounts.quarterly',
		missing: [],
		extra: ['3', '/'],
		reason: 'Finnish has no short word for a quarter and writes 3 kk',
	},
	{
		locales: ['fi'],
		key: 'finance.options.depositAmounts.quarterly',
		missing: [],
		extra: ['3', '/'],
		reason: 'Finnish has no short word for a quarter and writes 3 kk',
	},
	{
		locales: ['fi'],
		key: 'finance.options.contributionAmounts.semiAnnually',
		missing: [],
		extra: ['6', '/'],
		reason: 'Finnish has no short word for half a year and writes 6 kk',
	},
	{
		locales: ['sv'],
		key: 'finance.breakEvenPoint.contributionMarginPercent',
		missing: ['%'],
		extra: [],
		reason: 'Täckningsgrad is always a percentage',
	},
	{
		locales: ['fi'],
		key: 'infoFitness.caloriesBurned.whatIsAMet.p1',
		missing: ['kg'],
		extra: [],
		reason: 'The kilogram is written as a word: painokilo',
	},
	{
		locales: ['fi'],
		key: 'infoPrivacy.responsible.company',
		missing: ['ID'],
		extra: [],
		reason: 'A business ID is a Y-tunnus',
	},
	{
		locales: ['sv'],
		key: 'infoPrivacy.responsible.company',
		missing: ['ID'],
		extra: ['FO'],
		reason: 'A business ID is an FO-nummer',
	},
	{
		locales: ['sv'],
		key: 'infoFinance.dividendYield.takeaway4',
		missing: [],
		extra: ['USA'],
		reason: 'The usual Swedish name of the United States',
	},
	{
		locales: ['sv'],
		key: 'infoPrivacy.others.items.vercel',
		missing: [],
		extra: ['USA'],
		reason: 'The usual Swedish name of the United States',
	},
	{
		locales: ['es'],
		key: 'calculators.dollarCostAverage.name',
		missing: [],
		extra: ['DCA'],
		reason: 'Spanish texts use the English short name, and people search for it',
	},
	{
		locales: ['es'],
		key: 'infoPrivacy.responsible.company',
		missing: ['ID'],
		extra: [],
		reason: 'A business ID is a número de identificación',
	},
	{
		locales: ['es'],
		key: 'units.options.fuel.usgal',
		missing: ['US'],
		extra: [],
		reason: 'A US gallon is a galón estadounidense',
	},
	{
		locales: ['es'],
		key: 'infoAviation.fuelPlanning.volumeAndMass.p1',
		missing: ['US', 'US', 'US'],
		extra: [],
		reason: 'A US gallon is a galón estadounidense',
	},
	{
		locales: ['es'],
		key: 'infoAviation.weightAndBalance.fuelAndStandardWeights.p1',
		missing: ['US', 'US', 'US'],
		extra: [],
		reason: 'A US gallon is a galón estadounidense',
	},
	{
		locales: ['es'],
		key: 'infoFinance.dollarCostAverage.p2',
		missing: [],
		extra: ['DCA'],
		reason: 'The short name that the name of the calculator has',
	},
	{
		locales: ['es'],
		key: 'infoAviation.densityAltitude.howItIsCalculated.p1',
		missing: ['ICAO'],
		extra: ['OACI'],
		reason: 'The official Spanish name of ICAO',
	},
	{
		locales: ['es'],
		key: 'infoAviation.trueAirspeed.howItIsCalculated.p1',
		missing: ['ICAO'],
		extra: ['OACI'],
		reason: 'The official Spanish name of ICAO',
	},
	{
		locales: ['zh'],
		key: 'infoPrivacy.responsible.company',
		missing: ['ID'],
		extra: [],
		reason: 'A business ID is an 企业编号',
	},
	{
		locales: ['zh'],
		key: 'fitness.oneRepMax.percentOfOneRepMax',
		missing: ['%'],
		extra: [],
		reason: 'The percent sign is a word: 百分比',
	},
	{
		locales: ['zh'],
		key: 'units.options.fuel.usgal',
		missing: ['US'],
		extra: [],
		reason: 'A US gallon is a 美制加仑',
	},
	{
		locales: ['zh'],
		key: 'infoAviation.fuelPlanning.volumeAndMass.p1',
		missing: ['US', 'US', 'US'],
		extra: [],
		reason: 'A US gallon is a 美制加仑',
	},
	{
		locales: ['zh'],
		key: 'infoAviation.weightAndBalance.fuelAndStandardWeights.p1',
		missing: ['US', 'US', 'US'],
		extra: [],
		reason: 'A US gallon is a 美制加仑',
	},
	{
		locales: ['zh'],
		key: 'infoAviation.turnPerformance.standardRateTurn.item3',
		missing: [],
		extra: ['%'],
		reason: 'Chinese has no word for "percent" that stands beside digits',
	},
	{
		locales: ['zh'],
		key: 'infoEveryday.percentage.percentagePoints.p1',
		missing: [],
		extra: ['%'],
		reason: 'Chinese has no word for "percent" that stands beside digits',
	},
	{
		locales: ['zh'],
		key: 'landing.appDescriptions.wsbTickers',
		missing: [],
		extra: ['10'],
		reason: 'Chinese months are numbers: October is 10 月',
	},
];

// Texts that are the same in English, such as formulas.
const sameAsEnglish: { locales: Locale[]; key: string; reason: string }[] = [
	{
		locales: ['fi', 'sv', 'es'],
		key: 'infoFitness.oneRepMax.formulas.item1',
		reason: 'A formula',
	},
	{
		locales: ['fi', 'sv', 'es'],
		key: 'infoFitness.oneRepMax.formulas.item2',
		reason: 'A formula',
	},
];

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
							getArgumentNames(translation).join() !==
								getArgumentNames(source).join() ||
							getTags(translation).join() !== getTags(source).join()
						);
					});

				expect(mismatches).toEqual([]);
			});
		}
	);
});

describe('translations', () => {
	const readAllMessages = (locale: Locale) =>
		Object.fromEntries(
			readNamespaceFiles(locale).flatMap((file) =>
				Object.entries(flatten(readMessages(locale, file))).map(([key, value]) => [
					`${path.basename(file, '.json')}.${key}`,
					String(value),
				])
			)
		);
	const en = readAllMessages(defaultLocale);
	const translations = locales
		.filter((locale) => locale !== defaultLocale)
		.flatMap((locale) =>
			Object.entries(readAllMessages(locale))
				.filter(([key]) => key in en)
				.map(([key, message]) => ({ locale, key, message }))
		);

	it('have the numbers, symbols and units of the English text', () => {
		const found = translations.flatMap(({ locale, key, message }) =>
			getDifferences(en[key], message).map((difference) => ({ locale, key, ...difference }))
		);

		expect(applyExceptions(found, exceptions)).toEqual({ unexpected: [], stale: [] });
	});

	it('leave no English text', () => {
		const found = translations
			.filter(({ key, message }) => isLeftoverEnglish(en[key], message))
			.map(({ locale, key }) => `${locale} ${key}`);
		const allowed = sameAsEnglish.flatMap(({ locales, key }) =>
			locales.map((locale) => `${locale} ${key}`)
		);

		expect(found.sort()).toEqual(allowed.sort());
	});

	it.each(locales)('%s has the plural forms of the language', (locale) => {
		const problems = Object.entries(readAllMessages(locale)).flatMap(([key, message]) =>
			getPluralProblems(message, locale).map((problem) => `${key} ${problem}`)
		);

		expect(problems).toEqual([]);
	});

	// Traditional forms of common characters. Each has another form in Simplified Chinese.
	it('zh has no Traditional characters', () => {
		const traditional =
			/[計與資風飛機個們這時間單價數據發現開關網頁語選擇設輸結轉換軟體聯繫總額實際應該對於進過還會長東車馬門無為從後麼點當處幣貨賬戶導載員類別習慣國學]/gu;
		const problems = Object.entries(readAllMessages('zh')).flatMap(([key, message]) =>
			(message.match(traditional) ?? []).map((character) => `${key} ${character}`)
		);

		expect(problems).toEqual([]);
	});

	it('zh has no full-width letters', () => {
		const problems = Object.entries(readAllMessages('zh'))
			.filter(([, message]) => /[Ａ-Ｚａ-ｚ]/u.test(message))
			.map(([key]) => key);

		expect(problems).toEqual([]);
	});

	it.each(locales)('%s has only the digits 0–9 and no invisible characters', (locale) => {
		const problems = Object.entries(readAllMessages(locale)).flatMap(([key, message]) =>
			[...getForeignDigits(message), ...getInvisibleCharacters(message)].map(
				(character) => `${key} ${character}`
			)
		);

		expect(problems).toEqual([]);
	});
});
