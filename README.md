# KoronKorko Remastered

<div>
    <a href="https://www.omarkraidie.com/projects">
        <img src="https://img.shields.io/badge/✨%20portfolio-1b1b1b?style=for-the-badge" />
    </a>
    <a href="https://www.linkedin.com/in/omarkraidie/">
        <img src="https://img.shields.io/badge/LinkedIn-%230073b1?style=for-the-badge&logo=linkedin&logoColor=white" />
    </a>
</div>

## What is KoronKorko?

[KoronKorko][site] was previously created using the MERN stack with vanilla JavaScript & CSS. However, this implementation is a remastered version of the previous one and is developed using Next.js, NextAuth, MongoDB with Prisma, TypeScript and Tailwind CSS.

Check out the [previous version][KoronKorkoOld] of KoronKorko or its [source code][KoronKorkoCodeOld].

[KoronKorko][site] is a full-stack web-app developed by [Omar Kraidié][dev]. KoronKorko has 12 finance calculators (investing, business and trading), 12 aviation calculators (for pilots and student pilots), 4 fitness calculators (strength training and cardio) and 1 everyday calculator (percentages). Anyone can use the calculators without an account. All the available calculators are listed below in this `README.md` file.

The calculators on the home page can be searched by name or description and filtered by category (All, Finance, Aviation, Fitness or Everyday). The search and the selected category are kept in the URL (e.g. `/?q=wind&category=aviation`), so a filtered list can be shared as a link.

The users of KoronKorko can select a preferred currency in which all the monetary values are printed. The preferred currency will be saved either in local storage or in the authenticated users preferences.

Users can also choose their preferred units (speed, altitude, temperature, pressure, fuel, distance, vertical speed, weight, arm, running distance and pace) for the aviation and fitness calculators. The unit preferences are stored the same way as the preferred currency, and so is the preferred theme (light, dark or system).

KoronKorko is available in English, Finnish, Swedish, Spanish and Chinese (Simplified). The language, currency, theme and units are chosen in the Preferences modal in the navigation bar. Every language has its own URLs: English pages have no prefix, Finnish ones start with `/fi`, Swedish ones with `/sv`, Spanish ones with `/es` and Chinese ones with `/zh`, so a link shows its language to everybody. The chosen language is kept in a cookie and, for authenticated users, saved in their preferences: a URL without a prefix opens in it. The first visit is in English.

The privacy page (`/privacy`, linked in the footer and in the login window) tells what KoronKorko stores about its users, why, where and for how long. A change that stores something new about a user also updates that page in every language.

Every calculator shows a disclaimer: the finance calculators are for informational and educational purposes only and are not financial advice, and the aviation calculators are for training and educational use only and not for flight planning or navigation. The fitness calculators are for informational and educational purposes only and are not medical advice. The everyday calculators are for informational purposes only: check important results yourself.

Authenticated users can:

- save new calculations
- rename and update existing calculations
- import previously saved calculations
- delete previously saved calculations
- download everything that is stored about them, and delete their account (`/account`)

Heart rate zones and calories burned contain health-related values. They are saved only after the user has agreed to it, and withdrawing the consent on the account page deletes them. Calculating never needs a consent.

Users on the free plan can save a limited number of calculations per calculator. A premium plan (weekly, monthly or yearly, paid with Stripe) removes the limit.

## Finance Calculators

Calculators for investing, business and trading. Monetary values are shown in the preferred currency.

### [Compound Interest Calculator][1]

Calculate the compound interest of an investment or determine how long your invested money can last.

The compound interest is calculated from various inputs such as starting balance, interest rate, duration, contribution and more. The calculated interest data can be viewed in both numerical and visual form, and the breakdown can be downloaded as an Excel (`.xlsx`) file.

---

### [Annualized Return Calculator][2]

Calculate the annualized return (CAGR), total percent return, and total profit of an investment.

---

### [Present Value Calculator][3]

Calculate the present value of an investment with a specified discount rate.

---

### [Investment Time Calculator][4]

Calculate the amount of time needed to grow an investment to a certain future value given an annual interest rate.

---

### [Break Even Point Calculator][5]

Calculate the point at which total cost equals total revenue, indicating neither profit nor loss for your business.

---

### [Markup Calculator][6]

Calculate the difference between the cost and the selling price of your product.

---

### [Event Probability Calculator][7]

Calculate the probability of an event occurring at least once, more than once, or exactly once in a given number of attempts.

---

### [Price to Earnings Ratio Calculator][8]

Calculate the price-to-earnings (P/E) ratio of a company to determine if its stock is overvalued or undervalued.

---

### [Dollar Cost Average Calculator][9]

Calculate the average cost of an investment over a time period, given an interest rate, initial investment amount and a series of periodic investments.

---

### [Enterprise Value Calculator][10]

Calculate the enterprise value of a company, given its market capitalization, total debt, and total cash.

---

### [Liquidation Price Calculator][11]

Calculate the liquidation price of an asset, given its entry price and the leverage ratio of the investment.

---

### [Dividend Yield Calculator][12]

Calculate the dividend yield of a stock, given its dividend amount, frequency, and share price.

---

## Aviation Calculators

Calculators for pilots and student pilots. Values can be entered and shown in the units chosen in the unit preferences.

### [Crosswind Calculator][13]

Calculate the crosswind and headwind or tailwind components for a runway, given the runway heading and the wind direction and speed, including gust components when a gust speed is given.

---

### [Wind Triangle Calculator][14]

Calculate the true heading, wind correction angle and groundspeed, given the true course, true airspeed and the wind direction and speed.

---

### [Density Altitude Calculator][15]

Calculate the pressure altitude, ISA temperature deviation and density altitude, given the field elevation, QNH and outside air temperature.

---

### [Fuel Planning Calculator][16]

Calculate the trip fuel, reserve fuel and total fuel by volume or mass, given the fuel burn rate, flight time, reserve time, optional taxi and extra fuel, and fuel type (AVGAS or Jet A).

---

### [True Airspeed Calculator][17]

Calculate the true airspeed, Mach number and density altitude, given the calibrated airspeed, pressure altitude and outside air temperature.

---

### [Time Speed Distance Calculator][18]

Calculate the distance, groundspeed or flight time, given the other two.

---

### [True, Magnetic and Compass Heading Calculator][19]

Calculate the magnetic and compass heading, given the true heading, magnetic variation and compass deviation correction.

---

### [Cloud Base Calculator][20]

Estimate the cloud base above ground level and mean sea level, given the temperature, dew point and optional field elevation.

---

### [Glide Distance Calculator][21]

Calculate the glide distance over the ground, given the altitude, terrain elevation and glide ratio, and optionally the groundspeed, glide time and descent rate with a glide true airspeed and a headwind or tailwind.

---

### [Turn Performance Calculator][22]

Calculate the rate of turn, turn radius, load factor, time for a 360° turn and standard-rate bank angle of a coordinated level turn, given the true airspeed and bank angle, and optionally the stall speed in the turn.

---

### [Descent Planning Calculator][23]

Calculate where to start the descent (top of descent) from a vertical speed or descent angle, or the vertical speed needed to descend within a given distance, given the current and target altitude and the groundspeed. Also shows the time to descend and the descent gradient in %, ft/NM and degrees.

---

### [Weight and Balance Calculator][24]

Calculate the total weight, the moment of each station, the total moment (also divided by 1,000) and the center of gravity of an aircraft, given up to 20 stations with a weight or a fuel quantity and an arm, and optionally check the total against a maximum takeoff weight.

---

## Fitness Calculators

Calculators for training and exercise. Weights, running distances and paces can be entered and shown in the preferred units.

### [One-Rep Max Calculator][25]

Estimate the one-rep max with the Epley and Brzycki formulas, given the weight lifted and the number of reps (1 to 20), and see the training loads from 95% down to 50% of the Epley estimate.

---

### [Heart Rate Zones Calculator][26]

Calculate the maximum heart rate (measured, or estimated from the age with the Tanaka formula) and five training zones from 50% to 100% in whole bpm, given the age and optionally the resting heart rate (zones from the heart rate reserve, Karvonen method) and the measured maximum heart rate.

---

### [Calories Burned Calculator][27]

Estimate the calories burned during an activity (kcal = MET × body weight in kg × hours), given one of 15 walking, running, cycling, swimming, strength training and other activities with its MET value from the 2024 Adult Compendium of Physical Activities, the body weight and the duration.

---

### [Running Pace Calculator][28]

Calculate the running pace, time or distance, given the other two, in kilometres or miles and minutes per kilometre or per mile.

---

## Everyday Calculators

Calculators for questions that come up every day.

### [Percentage Calculator][29]

Calculate a percentage of a number, what percentage one number is of another, by how many percent a number changed, or a number after or before a change in percent.

---

## How to set up the project locally

### Prerequisites

- [Node.js](https://nodejs.org/) 24
- A [MongoDB](https://www.mongodb.com/) database (e.g. MongoDB Atlas; Prisma needs a replica set)
- A [Google OAuth](https://console.cloud.google.com/apis/credentials) client with the redirect URI `http://localhost:3000/api/auth/callback/google`
- A [GitHub OAuth app](https://github.com/settings/developers) with the callback URL `http://localhost:3000/api/auth/callback/github`
- A [Stripe](https://stripe.com/) account and the [Stripe CLI](https://docs.stripe.com/stripe-cli)

### Clone and install

```bash
git clone https://github.com/0mppula/koronkorko-remastered.git
cd koronkorko-remastered
npm install
```

### .env configuration

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

```bash
DATABASE_URL=                            # MongoDB connection string
NEXTAUTH_SECRET=                         # Random secret used to sign NextAuth JWTs
NEXTAUTH_URL=http://localhost:3000       # App URL for NextAuth (local development only, never set it on Vercel)
GITHUB_ID=                               # GitHub OAuth app client ID
GITHUB_SECRET=                           # GitHub OAuth app client secret
GOOGLE_CLIENT_ID=                        # Google OAuth client ID
GOOGLE_CLIENT_SECRET=                    # Google OAuth client secret
STRIPE_SECRET_KEY=                       # Stripe secret API key
STRIPE_WEBHOOK_SECRET=                   # Webhook signing secret (printed by `stripe listen`)
STRIPE_WEEKLY_PREMIUM_PRICE_ID=          # Stripe price ID of the weekly premium plan
STRIPE_MONTHLY_PREMIUM_PRICE_ID=         # Stripe price ID of the monthly premium plan
STRIPE_YEARLY_PREMIUM_PRICE_ID=          # Stripe price ID of the yearly premium plan
NEXT_PUBLIC_STRIPE_WEEKLY_PREMIUM_LINK=  # Stripe payment link of the weekly premium plan
NEXT_PUBLIC_STRIPE_MONTHLY_PREMIUM_LINK= # Stripe payment link of the monthly premium plan
NEXT_PUBLIC_STRIPE_YEARLY_PREMIUM_LINK=  # Stripe payment link of the yearly premium plan
NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL=  # Stripe customer portal URL
```

### Setup Prisma

Push the schema to your database and generate the Prisma client:

```bash
npx prisma db push
npx prisma generate
```

### Forward Stripe events to your webhook

The webhook handles `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted` events. Forward them to your local server and copy the printed signing secret to `STRIPE_WEBHOOK_SECRET`:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### Start the development server

```bash
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

## Available commands

| Command                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Start the development server                            |
| `npm run build`        | Generate the Prisma client and build for production     |
| `npm run start`        | Start the production server (after `npm run build`)     |
| `npm run lint`         | Lint the code with ESLint                               |
| `npm run typecheck`    | Generate the Next.js types and run the TypeScript check |
| `npm run format`       | Format all files with Prettier                          |
| `npm run format:check` | Check that all files are formatted with Prettier        |
| `npm test`             | Run the tests once with Vitest                          |
| `npm run test:watch`   | Run the tests with Vitest in watch mode                 |

## Development

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

Before committing, run:

```bash
npm run lint
npm run typecheck
npm run format:check   # or `npm run format` to fix formatting
npm test
```

The [CI workflow](.github/workflows/ci.yml) runs the same checks (after `npx prisma generate`) on every pull request and push to `master`. Vercel builds every push.

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router), [React](https://react.dev/) 19 and [TypeScript](https://www.typescriptlang.org/) 5
- [Prisma](https://www.prisma.io/) 5 with [MongoDB](https://www.mongodb.com/)
- [NextAuth.js](https://next-auth.js.org/) 4 (GitHub and Google, JWT sessions) with the Prisma adapter
- [Tailwind CSS](https://tailwindcss.com/) 3, [shadcn/ui](https://ui.shadcn.com/) (Radix UI), lucide-react, React Icons 5 and next-themes
- [TanStack Query](https://tanstack.com/query) 5 and axios 1
- [Zustand](https://zustand-demo.pmnd.rs/) 4
- [next-intl](https://next-intl.dev/) 4 (English, Finnish, Swedish, Spanish and Chinese, with the language in the URL)
- [React Hook Form](https://react-hook-form.com/) 7 and [Zod](https://zod.dev/) 3
- [Stripe](https://stripe.com/) (stripe-node 16)
- [Recharts](https://recharts.org/) 2, date-fns 3, json-as-xlsx 2 and Sonner 1
- [Vercel Analytics](https://vercel.com/analytics) 1
- [Vitest](https://vitest.dev/) 5, ESLint 9 and Prettier 3

[dev]: https://github.com/0mppula
[site]: https://www.koronkorko.com/
[1]: https://www.koronkorko.com/compound-interest-calculator
[2]: https://www.koronkorko.com/annualized-return-calculator
[3]: https://www.koronkorko.com/present-value-calculator
[4]: https://www.koronkorko.com/investment-time-calculator
[5]: https://www.koronkorko.com/break-even-point-calculator
[6]: https://www.koronkorko.com/markup-calculator
[7]: https://www.koronkorko.com/event-probability-calculator
[8]: https://www.koronkorko.com/price-to-earnings-ratio-calculator
[9]: https://www.koronkorko.com/dollar-cost-average-calculator
[10]: https://www.koronkorko.com/enterprise-value-calculator
[11]: https://www.koronkorko.com/liquidation-price-calculator
[12]: https://www.koronkorko.com/dividend-yield-calculator
[13]: https://www.koronkorko.com/crosswind-calculator
[14]: https://www.koronkorko.com/wind-triangle-calculator
[15]: https://www.koronkorko.com/density-altitude-calculator
[16]: https://www.koronkorko.com/fuel-planning-calculator
[17]: https://www.koronkorko.com/true-airspeed-calculator
[18]: https://www.koronkorko.com/time-speed-distance-calculator
[19]: https://www.koronkorko.com/heading-calculator
[20]: https://www.koronkorko.com/cloud-base-calculator
[21]: https://www.koronkorko.com/glide-distance-calculator
[22]: https://www.koronkorko.com/turn-performance-calculator
[23]: https://www.koronkorko.com/descent-planning-calculator
[24]: https://www.koronkorko.com/weight-and-balance-calculator
[25]: https://www.koronkorko.com/one-rep-max-calculator
[26]: https://www.koronkorko.com/heart-rate-zones-calculator
[27]: https://www.koronkorko.com/calories-burned-calculator
[28]: https://www.koronkorko.com/running-pace-calculator
[29]: https://www.koronkorko.com/percentage-calculator
[KoronKorkoOld]: https://koronkorko.herokuapp.com/
[KoronKorkoCodeOld]: https://github.com/0mppula/KoronKorko
