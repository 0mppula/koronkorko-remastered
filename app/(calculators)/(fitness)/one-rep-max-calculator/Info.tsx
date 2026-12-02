import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { calculatorDisclaimers } from '@/constants/data';

const Info = () => {
	return (
		<ReportSection title="How Is the One-Rep Max Calculated?">
			<p>
				The one-rep max (1RM) is the most weight you can lift for one repetition of an
				exercise. Instead of testing it directly, it can be estimated from a lighter weight
				lifted for several reps. The calculator uses the two most common formulas, Epley and
				Brzycki, with the weight lifted (w) and the number of reps (r).
			</p>

			<div className="mt-4">
				<TypographyH3>Epley and Brzycki Formulas</TypographyH3>

				<ul className="mt-4 list-disc pl-6 space-y-2">
					<li>Epley: 1RM = w × (1 + r / 30)</li>
					<li>Brzycki: 1RM = w × 36 / (37 − r)</li>
				</ul>

				<p className="mt-4">
					The Epley formula applies to more than one rep; for a single rep it would give
					slightly more than the weight lifted, so the calculator shows the weight lifted
					itself. Brzycki gives the weight lifted for one rep. Both formulas give the same
					result at 10 reps; below 10 reps, Epley gives a slightly higher estimate. For
					example, 100 lb lifted for 10 reps gives about 133 lb with both formulas, and
					100 lb for 6 reps gives about 120 lb with Epley and 116 lb with Brzycki.
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>Training Loads</TypographyH3>

				<p className="mt-4">
					The table shows the loads from 95% down to 50% of the Epley estimate, in 5%
					steps.
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>Accuracy</TypographyH3>

				<p className="mt-4">
					An estimate is often reasonable, but it may differ from the actual 1RM by 10% or
					more. The calculator accepts 1 to 20 reps, but above about 10 reps the formulas
					diverge greatly, so the estimates become less reliable.
				</p>
			</div>

			<p>{calculatorDisclaimers.fitness}</p>

			<ReportSource
				href="https://en.wikipedia.org/wiki/One-repetition_maximum"
				text="Wikipedia"
			/>
		</ReportSection>
	);
};

export default Info;
