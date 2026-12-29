import { readdirSync, readFileSync } from 'fs';
import { join, relative } from 'path';
import { describe, expect, it } from 'vitest';

// Every page can be mirrored for a language written from right to left. Classes for a fixed side
// (`ml-2`) stay where they are, those that follow the text direction (`ms-2`) move with the text.

const root = join(__dirname, '..');
const folders = ['app', 'components'];

/** Classes that need a number or a size behind them: `left-2`, but not `left-to-right`. */
const sideClasses: Record<string, string> = {
	ml: 'ms',
	mr: 'me',
	pl: 'ps',
	pr: 'pe',
	'scroll-ml': 'scroll-ms',
	'scroll-mr': 'scroll-me',
	'scroll-pl': 'scroll-ps',
	'scroll-pr': 'scroll-pe',
	left: 'start',
	right: 'end',
};

/** Classes that also work alone: `border-l` and `border-l-2`. */
const namedClasses: Record<string, string> = {
	'text-left': 'text-start',
	'text-right': 'text-end',
	'float-left': 'float-start',
	'float-right': 'float-end',
	'clear-left': 'clear-start',
	'clear-right': 'clear-end',
	'border-l': 'border-s',
	'border-r': 'border-e',
	'rounded-l': 'rounded-s',
	'rounded-r': 'rounded-e',
	'rounded-tl': 'rounded-ss',
	'rounded-tr': 'rounded-se',
	'rounded-bl': 'rounded-es',
	'rounded-br': 'rounded-ee',
};

const oneClassPerDirection = 'one class with `ltr:` and one with `rtl:`';

/** Classes without a counterpart that follows the text direction. */
const otherClasses: Record<string, string> = {
	'space-x': '`gap-` with `flex`',
	'divide-x': oneClassPerDirection,
	'translate-x': oneClassPerDirection,
	'slide-in-from-left': oneClassPerDirection,
	'slide-in-from-right': oneClassPerDirection,
	'slide-out-to-left': oneClassPerDirection,
	'slide-out-to-right': oneClassPerDirection,
};

/** Classes that are right in both directions, by file. */
const allowedClasses: Record<string, string[]> = {
	// Centres the window. It has to be the same side as in `translate-x`, which knows no direction.
	'components/ui/dialog.tsx': [
		'left-[50%]',
		'translate-x-[-50%]',
		'data-[state=open]:slide-in-from-left-1/2',
		'data-[state=closed]:slide-out-to-left-1/2',
	],
};

/** Written for one direction, or for the side on which Radix opened a menu: a real side. */
const variantsWithRealSide = ['ltr', 'rtl', 'data-[side=left]', 'data-[side=right]'];

/** `md:hover:-ml-2` → `['md', 'hover', '-ml-2']`. A colon in brackets doesn't separate. */
const splitVariants = (className: string) => className.split(/:(?![^[]*\])/);

const getReplacement = (className: string): string | undefined => {
	const variants = splitVariants(className);
	const utility = variants.pop() ?? '';

	if (variants.some((variant) => variantsWithRealSide.includes(variant))) return undefined;

	const [, prefix, name] = utility.match(/^(!?-?)(.*)$/) ?? [];
	const replace = (from: string, to: string) =>
		`\`${[...variants, `${prefix}${to}${name.slice(from.length)}`].join(':')}\``;

	for (const [from, to] of Object.entries(sideClasses)) {
		if (
			name.startsWith(`${from}-`) &&
			/^(\d|px|auto|full|\[)/.test(name.slice(from.length + 1))
		)
			return replace(from, to);
	}
	for (const [from, to] of Object.entries(namedClasses)) {
		if (name === from || name.startsWith(`${from}-`)) return replace(from, to);
	}
	for (const [from, instead] of Object.entries(otherClasses)) {
		if (name === from || name.startsWith(`${from}-`)) return instead;
	}

	return undefined;
};

/** One line for every class of a fixed side, with the class to use instead. */
const findSideClasses = (source: string, allowed: string[] = []) =>
	source.split('\n').flatMap((line, index) =>
		line.split(/[\s'"`;{}]+/).flatMap((className) => {
			const replacement = allowed.includes(className) ? undefined : getReplacement(className);

			return replacement ? [`${index + 1}: \`${className}\` → ${replacement}`] : [];
		})
	);

const getFiles = () =>
	folders
		.flatMap((folder) =>
			readdirSync(join(root, folder), { recursive: true, withFileTypes: true })
				.filter((entry) => entry.isFile() && /(?<!\.test)\.(tsx?|css)$/.test(entry.name))
				.map((entry) => relative(root, join(entry.parentPath, entry.name)))
		)
		.map((file) => ({ file, source: readFileSync(join(root, file), 'utf8') }));

describe('findSideClasses', () => {
	it.each([
		['ml-6', '`ms-6`'],
		['md:right-6', '`md:end-6`'],
		['-right-2', '`-end-2`'],
		['!pr-10', '`!pe-10`'],
		['[&:has([role=checkbox])]:pr-0', '`[&:has([role=checkbox])]:pe-0`'],
		['left-[50%]', '`start-[50%]`'],
		['text-left', '`text-start`'],
		['border-l', '`border-s`'],
		['rounded-l-lg', '`rounded-s-lg`'],
		['rounded-tr-md', '`rounded-se-md`'],
		['space-x-2', '`gap-` with `flex`'],
		['-translate-x-1/2', oneClassPerDirection],
	])('finds %s and names the class to use', (className, replacement) => {
		expect(findSideClasses(`<p className="flex ${className} mt-2">`)).toEqual([
			`1: \`${className}\` → ${replacement}`,
		]);
	});

	it.each([
		'text-lg',
		'rounded-lg',
		'border-red-500',
		'ms-6',
		'px-4',
		'from-left-to-right',
		'right-to-left',
		'left',
		'mr',
		'mrs-2',
		'bottom-right',
		'rtl:-translate-x-2',
		'data-[side=right]:slide-in-from-left-2',
	])('leaves %s alone', (className) => {
		expect(findSideClasses(`<p className="flex ${className} mt-2">`)).toEqual([]);
	});

	it('finds classes in every kind of string, and says in which line', () => {
		const source = 'cn(\'ml-1\', isOpen && "mr-2",\n`pl-3 ${size} pr-4`)';

		expect(findSideClasses(source)).toEqual([
			'1: `ml-1` → `ms-1`',
			'1: `mr-2` → `me-2`',
			'2: `pl-3` → `ps-3`',
			'2: `pr-4` → `pe-4`',
		]);
	});

	it('leaves out only the allowed classes of a file', () => {
		const allowed = allowedClasses['components/ui/dialog.tsx'];

		expect(findSideClasses('left-[50%] translate-x-[-50%]', allowed)).toEqual([]);
		expect(findSideClasses('left-[50%] left-4', allowed)).toEqual(['1: `left-4` → `start-4`']);
	});
});

describe('classes in app/ and components/', () => {
	const files = getFiles();

	it('follow the text direction', () => {
		expect(files.length).toBeGreaterThan(100);
		expect(
			files.flatMap(({ file, source }) =>
				findSideClasses(source, allowedClasses[file]).map((found) => `${file}:${found}`)
			)
		).toEqual([]);
	});

	it.each(Object.entries(allowedClasses))('%s still has its allowed classes', (file, allowed) => {
		const source = files.find((entry) => entry.file === file)?.source ?? '';

		expect(allowed.filter((className) => !source.includes(className))).toEqual([]);
	});
});
