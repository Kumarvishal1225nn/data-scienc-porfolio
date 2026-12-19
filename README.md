# Kumar Vishal: portfolio

My personal site, built as one scrolling data story. About 1,500 dots start as noise and settle into a real chart from each project as you scroll.

**Live site:** https://vishal-portfolio-lime-ten.vercel.app

## Projects on the site

| Project | Code |
| --- | --- |
| Inventory data migration | [inventory-data-migration](https://github.com/Kumarvishal1225nn/inventory-data-migration) |
| Walmart sales analytics in SQL | [walmart-sales-analytics-sql](https://github.com/Kumarvishal1225nn/walmart-sales-analytics-sql) |
| Portfolio risk dashboard | [portfolio-risk-dashboard](https://github.com/Kumarvishal1225nn/portfolio-risk-dashboard) |
| Himachal tourism forecasting | [hp-tourism-demand-forecasting](https://github.com/Kumarvishal1225nn/hp-tourism-demand-forecasting) |

## Built with

Next.js, React, TypeScript and the Canvas API. No animation library. Motion is reduced for visitors who ask for less of it.

## Run it

Needs Node.js 20 or newer.

~~~bash
npm install
npm run dev
~~~

## Where things are

| What | File |
| --- | --- |
| Text, projects, colours per project | `src/data/content.ts` |
| Chart numbers | `src/data/charts.ts` |
| How the dots form each chart | `src/components/formations.ts` |
| Scrolling and animation | `src/components/story.tsx` |
| Links, photo and resume paths | `src/config/site.ts` |
