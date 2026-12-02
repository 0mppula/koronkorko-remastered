import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { calculatorDisclaimers } from '@/constants/data';

const Info = () => {
	return (
		<ReportSection title="What Is Running Pace?">
			<p>
				Running pace is the time it takes to cover one unit of distance, such as one
				kilometre or one mile. Runners use it to plan a race or a training run: distance,
				time and pace are linked, so any two of them give the third.
			</p>

			<div className="mt-4">
				<TypographyH3>How It Is Calculated</TypographyH3>

				<p className="mt-4">
					Pace is time divided by distance, so the three relations are:
				</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>
						Pace = time ÷ distance. Running 10 km in 50 minutes is a pace of 50 ÷ 10 = 5
						minutes per kilometre (5 min 0 s /km).
					</li>

					<li>
						Time = pace × distance. Running 5 km at 5 min 30 s per kilometre takes 5.5 ×
						5 = 27.5 minutes (27 min 30 s).
					</li>

					<li>
						Distance = time ÷ pace. Running for 60 minutes at 4 minutes per kilometre
						covers 60 ÷ 4 = 15 km.
					</li>
				</ul>

				<p>
					The pace is entered in decimal minutes: 5 min 30 s is 5.5 and 5 min 15 s is 5.25
					(seconds ÷ 60). Seconds of the time can be entered the same way in the minutes
					box.
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>Kilometres and Miles</TypographyH3>

				<p className="mt-4">
					One mile is exactly 1.609344 km. A mile takes 1.609344 times as long as a
					kilometre at the same speed, so a pace of 5 min 0 s /km is 5 × 1.609344 =
					8.04672 minutes per mile, or 8 min 3 s /mi. The distance and pace units can be
					chosen separately in the unit preferences.
				</p>
			</div>

			<p>{calculatorDisclaimers.fitness}</p>

			<ReportSource
				href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9"
				text="NIST Guide to the SI, Appendix B.9"
			/>
		</ReportSection>
	);
};

export default Info;
