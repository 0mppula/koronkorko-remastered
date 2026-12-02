import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { calculatorDisclaimers } from '@/constants/data';

const Info = () => {
	return (
		<ReportSection title="How Are the Heart Rate Zones Calculated?">
			<p>
				Heart rate zones divide the range up to your maximum heart rate into five training
				intensities. The calculator uses your measured maximum heart rate if you enter one;
				otherwise it estimates it from your age.
			</p>

			<div className="mt-4">
				<TypographyH3>Maximum Heart Rate</TypographyH3>

				<p className="mt-4">
					The estimate uses the formula of Tanaka, Monahan and Seals (2001) for healthy
					adults: HRmax = 208 − 0.7 × age. For example, at age 40 it gives 180 bpm. The
					formula predicts the average of people of the same age well, but individuals
					vary: for a given age, the standard deviation is about 12 bpm. A maximum heart
					rate measured in a maximal exercise test is more accurate than any estimate.
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>Zones</TypographyH3>

				<p className="mt-4">
					The five zones follow Polar&apos;s split: zone 1 (very light) is 50–60% of the
					maximum heart rate, zone 2 (light) 60–70%, zone 3 (moderate) 70–80%, zone 4
					(hard) 80–90% and zone 5 (maximum) 90–100%. With a maximum heart rate of 180
					bpm, zone 2 is 108–126 bpm.
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>Heart Rate Reserve (Karvonen Method)</TypographyH3>

				<p className="mt-4">
					If you enter your resting heart rate, the same percentages are applied to your
					heart rate reserve, the difference between the maximum and resting heart rate:
					heart rate = resting + % × (maximum − resting). For example, with a maximum
					heart rate of 180 bpm and a resting heart rate of 70 bpm, 50% is 70 + 0.5 × 110
					= 125 bpm. Without a resting heart rate, the zones are percentages of the
					maximum heart rate.
				</p>

				<p className="mt-4">
					The zones are rounded to whole beats per minute, so the upper limit of one zone
					is the lower limit of the next.
				</p>
			</div>

			<p>{calculatorDisclaimers.fitness}</p>

			<ReportSource href="https://en.wikipedia.org/wiki/Heart_rate" text="Wikipedia" />
		</ReportSection>
	);
};

export default Info;
