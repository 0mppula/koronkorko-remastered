import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { calculatorDisclaimers, fitnessActivities } from '@/constants/data';

const Info = () => {
	return (
		<ReportSection title="How Are the Calories Burned Calculated?">
			<p>
				The calculator estimates the energy used by an activity from its MET value, your
				body weight and the duration. The MET values come from the 2024 Adult Compendium of
				Physical Activities, which lists the energy cost of over 1,100 activities.
			</p>

			<div className="mt-4">
				<TypographyH3>What Is a MET?</TypographyH3>

				<p className="mt-4">
					A MET (metabolic equivalent) is the ratio of the work metabolic rate to the
					resting metabolic rate. The Compendium defines one MET as 1 kcal per kg of body
					weight per hour, roughly the energy cost of sitting quietly. An activity of 4
					METs uses about four times as much energy as sitting quietly.
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>The Formula</TypographyH3>

				<p className="mt-4">
					Because one MET is 1 kcal/kg/h, the calories burned are the MET value multiplied
					by the body weight in kilograms and the duration in hours:
				</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>kcal = MET × body weight (kg) × duration (h)</li>
					<li>
						Running at 6 mph (9.3 METs) for 1 hour with a body weight of 70 kg: 9.3 × 70
						× 1 = 651 kcal.
					</li>
				</ul>

				<p>
					A body weight in pounds is converted to kilograms first (1 lb = 0.45359237 kg).
					The result is shown in whole kilocalories.
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>Activities and Compendium Codes</TypographyH3>

				<p className="mt-4">
					Each activity has a five-digit Compendium code: the first two digits are the
					major heading (e.g. 17 for walking) and the last three the specific activity.
					Speeds are given in mph as in the Compendium, with the km/h equivalent rounded
					to one decimal.
				</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					{fitnessActivities.map(({ value, label, met, compendiumCode }) => (
						<li key={value}>
							{label}: {met.toFixed(1)} METs (code {compendiumCode})
						</li>
					))}
				</ul>
			</div>

			<div className="mt-4">
				<TypographyH3>Accuracy</TypographyH3>

				<p className="mt-4">
					The 2024 Adult Compendium was tailored for adults aged 19 to 59. Its values come
					from published measurements; all the activities here use measured values, not
					estimated ones. The MET value describes an activity, not a person, so the result
					is an estimate: it doesn&apos;t account for age, sex, fitness or how hard you
					actually work.
				</p>
			</div>

			<p>{calculatorDisclaimers.fitness}</p>

			<ReportSource
				href="https://pacompendium.com/"
				text="Compendium of Physical Activities"
			/>
		</ReportSection>
	);
};

export default Info;
