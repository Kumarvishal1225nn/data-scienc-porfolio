import type { SceneId } from "./content";

/* The longer write-up behind "Full project details". */

export interface Detail {
  problem: string;
  facts: { value: string; label: string }[];
  steps: string[];
  foundTitle?: string;
  found: string[];
  images?: { src: string; alt: string; w: number; h: number }[];
}

const img = (name: string, alt: string, w: number, h: number) => ({ src: `/images/projects/${name}.png`, alt, w, h });

export const details: Record<SceneId, Detail> = {
  telemetry: {
    problem:
      "Weather stations lose signal for minutes, hours or days, and every gap makes the data harder to use. During my internship at Annam.AI, IIT Ropar, I built the pipeline that finds those gaps and fills them.",
    facts: [
      { value: "143", label: "stations covered" },
      { value: "0.9911", label: "R² on filled values" },
      { value: "0.7252", label: "RMSE, LightGBM model" },
      { value: "136", label: "outages detected" },
    ],
    steps: [
      "Put every station on the same 5-minute grid, because each one reported at its own pace.",
      "Found every outage and sorted it by length.",
      "Filled the shortest gaps with a straight line between the two nearest readings.",
      "Filled medium gaps with a LightGBM and Random Forest ensemble.",
      "Filled the longest gaps from nearby stations, giving closer ones more weight.",
      "Wrote the filled rows back to the same DynamoDB tables, so running it twice never creates duplicates.",
    ],
    foundTitle: "What came out of it",
    found: [
      "It runs in production on AWS Fargate, started on a schedule by EventBridge.",
      "One simple task now goes through all stations in turn. It replaced a heavier parallel design and costs less to run.",
      "Fields such as location and device ID are never estimated. They are copied from the nearest real reading.",
      "I wrote the Terraform setup, the deployment guide and a 26-page design document.",
    ],
  },
  inventory: {
    problem:
      "FreshKart, a fictional grocery chain with 3 stores and a warehouse, keeps its stock in messy files: repeated suppliers, 6 styles of item code and missing counts. The job is to move it all into one clean system and prove nothing was lost.",
    facts: [
      { value: "73 to 52", label: "supplier records" },
      { value: "538 to 520", label: "product records" },
      { value: "6 to 1", label: "item code formats" },
      { value: "14/14", label: "SQL checks passed" },
    ],
    steps: [
      "Wrote the requirements document and mapped how stock is handled today and how it should work.",
      "Compared the two in a gap analysis and mapped every old field to its new one.",
      "Moved the data through 15 transformation rules, logging every exception.",
      "Ran 14 SQL checks and compared the old and new totals.",
      "Planned the project, tracked risks in a RAID log and wrote the user acceptance tests.",
      "Designed a 2-page KPI dashboard for stock health and data quality.",
    ],
    found: [
      "The first trial run passed 13 of 14 checks. After the fix, the second passed all 14.",
      "39 duplicates were merged: 21 suppliers and 18 products.",
      "Old and new totals match with no unexplained difference.",
      "Only 77.8% of stock counts agreed with their movement records, so the output includes a list of items to recount.",
    ],
    images: [
      img("inventory-health", "Stock health: value, stock-outs and items to recount", 2080, 1170),
      img("inventory-migration", "Migration quality: exceptions by rule and the final reconciliation", 2080, 1170),
    ],
  },
  walmart: {
    problem:
      "What makes one store sell more than another, and where should the business focus? I answered it in SQL, using public Walmart data from 45 stores and 81 departments.",
    facts: [
      { value: "421,570", label: "sales records" },
      { value: "29", label: "business questions in SQL" },
      { value: "21", label: "data quality checks" },
      { value: "8", label: "recommendations" },
    ],
    steps: [
      "Loaded the data into a database with keys and rules, then ran 21 quality checks.",
      "Wrote 16 queries on store performance: growth, seasons, holidays and department share.",
      "Wrote 13 more on a second dataset of 1,000 supermarket bills: branch, product and time of day.",
      "Used CTEs and window functions such as RANK, LAG and rolling averages.",
      "Turned the results into a trend report with 8 recommendations.",
    ],
    found: [
      "29 of 81 departments bring in 80% of sales.",
      "The week before Christmas sells 70% more than a normal week. Thanksgiving sells 43% more.",
      "8 of 45 stores are shrinking. Store 14 lost about $7.3 million over 39 weeks.",
      "Small stores sell about $606 per square foot a year, against $404 for the largest type.",
      "In the second dataset, the profit column was really a flat 5% tax, so I did not use it as profit.",
    ],
    images: [
      img("walmart-store-growth", "37 stores are growing and 8 are shrinking", 1700, 782),
      img("walmart-departments", "A few departments bring in most of the sales", 1700, 612),
    ],
  },
  risk: {
    problem:
      "How much risk does a mixed Indian portfolio take for its return, and which holdings cause it? I tested a hypothetical ₹10 lakh portfolio of 8 NSE stocks and 4 ETFs on real prices from November 2021 to November 2026.",
    facts: [
      { value: "+67.5%", label: "total return, Nifty 50 +38.8%" },
      { value: "0.42", label: "Sharpe ratio, Nifty 50 0.06" },
      { value: "0.77", label: "beta" },
      { value: "69/69", label: "SQL and Python metrics match" },
    ],
    steps: [
      "Loaded NSE prices into a database and checked their quality.",
      "Wrote 10 SQL queries for returns, volatility, Sharpe ratio, drawdown, beta and correlation.",
      "Recalculated the core metrics in Python, then added Value at Risk and each holding's share of the risk.",
      "Compared both sets of results. All 69 metrics match.",
      "Built the Power BI data model and DAX measures, with dashboard previews.",
    ],
    found: [
      "Gold added the least risk for its size: 18.8% of the portfolio, but only 12.2% of its risk.",
      "L&T added the most: 6.2% of the portfolio and 8.9% of its risk.",
      "TCS and Infosys both fell more than 50% from their peaks.",
      "Rebalancing every quarter did not help. It returned 10.5% a year, against 10.9% for leaving it alone.",
      "I chose the portfolio for this study, so the result doesn't show skill at picking stocks. It leaves out dividends, taxes and trading costs.",
    ],
    images: [
      img("risk-overview", "Overview: growth, drawdown and volatility against the Nifty 50", 2080, 1170),
      img("risk-allocation", "Which holdings add more risk than their size", 2080, 1170),
    ],
  },
  tourism: {
    problem:
      "Where and when does tourist traffic build up in Himachal Pradesh, and how far ahead can it be forecast? This is my dissertation. The vehicle records are synthetic, matched to published tourism department figures.",
    facts: [
      { value: "100,000", label: "synthetic vehicle records" },
      { value: "12", label: "districts, 2023 to 2024" },
      { value: "9–10%", label: "daily forecast error" },
      { value: "16%", label: "error of a simple weekly guess" },
    ],
    steps: [
      "Collected published tourism figures to use as targets.",
      "Generated the vehicle records, then added realistic faults such as duplicates and missing speeds.",
      "Cleaned the data, checked it against the published totals and ran four hypothesis tests.",
      "Grouped districts by travel pattern with K-Means.",
      "Looked for faulty readings with Isolation Forest.",
      "Forecast daily traffic up to 7 days ahead with SARIMA.",
    ],
    found: [
      "Daily traffic can be forecast a week ahead, and SARIMA beat the simple guess every time.",
      "Districts fall into 4 patterns: peak-season, pilgrimage, high-altitude and bad-weather low season.",
      "Weekends are more congested: an index of 46.4, against 37.5 on weekdays.",
      "The model found 146 of 150 faulty speed readings, but missed all 40 faults in the tourist counts.",
      "Two years is too little data for monthly forecasts. Their error was about 25%.",
    ],
    images: [
      img("tourism-forecast", "Daily forecast against the actual values, and the error for each day ahead", 2062, 591),
      img("tourism-patterns", "The four travel patterns, and how they change through the year", 1902, 655),
    ],
  },
};
