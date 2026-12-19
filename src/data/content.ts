/* All text on the site lives here. */

const gh = "https://github.com/Kumarvishal1225nn/";

export type SceneId = "telemetry" | "inventory" | "walmart" | "risk" | "tourism";

export interface Scene {
  id: SceneId;
  /** Section background, text, dot and highlight-dot colours. */
  bg: string;
  fg: string;
  dot: string;
  hot: string;
  title: string;
  result: string;
  facts: { value: string; label: string }[];
  caption: string;
  tools: string;
  repo?: string;
}

export const scenes: Scene[] = [
  {
    id: "telemetry",
    bg: "#1233b8", fg: "#ffffff", dot: "#8fc5ff", hot: "#ffe04a",
    title: "Filling the gaps in 143 weather stations",
    result:
      "Sensors drop out. I built the pipeline that finds each gap and fills it, during my internship at Annam.AI, IIT Ropar. It runs in production on AWS.",
    facts: [
      { value: "143", label: "stations covered" },
      { value: "0.991", label: "R² on filled values" },
      { value: "136", label: "outages detected" },
    ],
    caption: "Yellow dots are filled values. This drawing shows the method, not live readings.",
    tools: "Python, LightGBM, XGBoost, AWS Fargate, DynamoDB, Terraform",
  },
  {
    id: "inventory",
    bg: "#ffffff", fg: "#081a5c", dot: "#1740e0", hot: "#ff7a1a",
    title: "73 messy supplier records become 52 clean ones",
    result:
      "A business analysis project on synthetic data: requirements, process maps, data mapping and testing for moving a retailer's stock into one system.",
    facts: [
      { value: "14/14", label: "SQL checks passed" },
      { value: "39", label: "duplicates merged" },
      { value: "0", label: "unexplained differences" },
    ],
    caption: "Each block is one supplier. Orange dots are duplicate records merged into it.",
    tools: "SQL, Python, Excel, DAX, BRD, UAT",
    repo: gh + "inventory-data-migration",
  },
  {
    id: "walmart",
    bg: "#ffe04a", fg: "#081a5c", dot: "#1740e0", hot: "#e0261f",
    title: "Where Walmart's sales really come from",
    result:
      "I wrote 29 SQL queries over 421,570 sales records. A third of departments bring in 80% of sales, and the week before Christmas sells 70% more than a normal week.",
    facts: [
      { value: "421,570", label: "sales records" },
      { value: "45", label: "stores compared" },
      { value: "29", label: "SQL queries" },
    ],
    caption: "Total sales each week, February 2010 to October 2012. Red marks the six biggest weeks.",
    tools: "SQL window functions, CTEs, SQLite, Python",
    repo: gh + "walmart-sales-analytics-sql",
  },
  {
    id: "risk",
    bg: "#1233b8", fg: "#ffffff", dot: "#7f9bf5", hot: "#ffe04a",
    title: "Is the extra return worth the risk?",
    result:
      "Five years of real NSE prices for a hypothetical ₹10 lakh portfolio. It returned more than the Nifty 50 with smaller swings. I calculated every core metric in both SQL and Python to check it.",
    facts: [
      { value: "10.9%", label: "a year, Nifty 6.8%" },
      { value: "-13.1%", label: "worst fall, Nifty -16.5%" },
      { value: "69/69", label: "metrics match" },
    ],
    caption: "Value of ₹10 lakh invested in November 2021. The yellow line is the portfolio, the pale blue one is the Nifty 50.",
    tools: "Python, SQL, DAX, Power BI data model",
    repo: gh + "portfolio-risk-dashboard",
  },
  {
    id: "tourism",
    bg: "#1740e0", fg: "#ffffff", dot: "#b9caff", hot: "#ffe04a",
    title: "Forecasting a week of Himachal traffic",
    result:
      "My dissertation uses 100,000 synthetic vehicle records matched to published tourism figures. The daily forecast is off by about 9 to 10%, against 16% for a simple weekly guess.",
    facts: [
      { value: "9–10%", label: "daily forecast error" },
      { value: "4", label: "travel patterns found" },
      { value: "12", label: "districts" },
    ],
    caption: "Tourist arrivals by month. Yellow is the 2025 outlook, a rough guide with a 25% margin.",
    tools: "Python, SARIMA, K-Means, Isolation Forest",
    repo: gh + "hp-tourism-demand-forecasting",
  },
];

export const moreProjects: { title: string; text: string; tools: string; repo?: string }[] = [
  { title: "Air quality forecasting", text: "A group project that fills missing pollution readings for Indian cities and forecasts the next few days.", tools: "Python, time series, CPCB data" },
  { title: "Text sentiment analysis", text: "Sorts text into positive, neutral or negative. Built during training at C-DAC Patna.", tools: "Python, TF-IDF, Linear SVM", repo: gh + "Text-Sentiment-Analysis" },
  { title: "NYC taxi network", text: "Maps trips between the city's 263 taxi zones as a graph to find the busiest hubs.", tools: "Neo4j, Tableau" },
  { title: "Bike sharing demand", text: "Predicts how many bikes will be rented from weather and time of day.", tools: "Python, regression", repo: gh + "Bike-Sharing-Demand-Prediction" },
  { title: "Global supply chain network", text: "Maps suppliers and flows to show which links the chain depends on.", tools: "Python, SQL, network analysis" },
];

export const experience: { when: string; role: string; org: string; text?: string; photo?: { src: string; alt: string; pos: string } }[] = [
  {
    when: "May to Jul 2026", role: "Data Analyst Intern", org: "Annam.AI, IIT Ropar",
    text: "Shipped the sensor gap-filling pipeline to production, cut its running cost by simplifying the AWS setup, and wrote the 26-page design document.",
    photo: { src: "/images/experience/annam.jpg", alt: "Vishal at the Annam.AI office", pos: "60% 45%" },
  },
  {
    when: "Summer research", role: "Research Intern", org: "IIT Ropar, with Prof. Abhilasha Nanda",
    photo: { src: "/images/experience/iit-ropar-research.jpg", alt: "Vishal with Prof. Abhilasha Nanda at IIT Ropar", pos: "50% 30%" },
  },
  { when: "Dec 2025 to Jan 2026", role: "AI and Data Science Trainee", org: "C-DAC Patna", text: "Certified training in Python, analysis and machine learning." },
  { when: "Internship", role: "Intern", org: "Bharat Space Education Research Centre" },
  {
    when: "Jul 2022 to Dec 2024", role: "Assistant Manager", org: "A.R. Hotel & Restaurant",
    text: "Ran daily operations for 29 months, forecast stock demand to cut waste, and traced repeat complaints to their cause.",
  },
];

export const education = [
  { when: "2025 to 2027", what: "MS Data Science & Management", where: "IIT Ropar and IIM Amritsar" },
  { when: "2018 to 2022", what: "B.Tech Computer Science", where: "Lovely Professional University" },
];

export const skills = [
  { name: "Analysis", items: ["SQL", "Python", "Pandas", "Advanced Excel", "R", "Statistics"] },
  { name: "Reporting", items: ["Power BI", "DAX", "Tableau", "Data modelling", "Data storytelling"] },
  { name: "Machine learning", items: ["Scikit-learn", "LightGBM", "XGBoost", "Time series", "NLP"] },
  { name: "Engineering", items: ["AWS", "Docker", "PostgreSQL", "Neo4j", "Git"] },
  { name: "Business", items: ["Requirements analysis", "Root-cause analysis", "Stakeholder management"] },
];

export const certifications = [
  "McKinsey Forward Program",
  "Power BI Data Modeling with DAX",
  "SQL for Data Analytics, Internshala",
  "Excel Analytics",
];
