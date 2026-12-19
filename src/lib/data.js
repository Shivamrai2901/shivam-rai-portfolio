// Everything the page says lives here, so copy can be corrected in one place.

export const PROFILE = {
  name: 'Shivam Rai',
  role: 'Data Engineer',
  location: 'Delhi, India',
  email: 'shivamrai2901@gmail.com',
  linkedin: 'https://www.linkedin.com/in/shivam-rai-454a15248',
  github: 'https://github.com/Shivamrai2901',
  kaggle: 'https://www.kaggle.com/shivamrai2901',
  resume: '/Shivam_Rai_Resume.pdf',
}

// The word that rolls in the hero: "Data engineer building ___"
export const ROLLING = ['ETL pipelines', 'lakehouses', 'star schemas', 'data checks', 'dashboards']

// The layer picker under the hero headline
export const LAYERS = [
  {
    id: 'bronze',
    label: 'Bronze',
    dim: 'Raw data in,',
    bright: 'kept as it arrived.',
    sub: 'Azure Data Factory lands the source files in ADLS Gen2 untouched, so every run can be traced back to its source.',
  },
  {
    id: 'silver',
    label: 'Silver',
    dim: 'Cleaned and checked,',
    bright: 'before anyone sees it.',
    sub: 'PySpark on Databricks removes nulls and duplicates and catches schema drift before it spreads.',
  },
  {
    id: 'gold',
    label: 'Gold',
    dim: 'Shaped for questions,',
    bright: 'not just storage.',
    sub: 'Aggregations built around how people ask: returns, performance and trends over time.',
  },
  {
    id: 'serve',
    label: 'Serve',
    dim: 'Served as a star schema,',
    bright: 'ready for BI.',
    sub: 'Facts and dimensions in Azure SQL, so reports stay fast and simple to build.',
  },
]

export const STORY = {
  lead: 'So what do I do?',
  // [text, emphasis] pairs; emphasis lights brighter
  parts: [
    ['Well... I', true],
    ['@avatar', true],
    ['turn messy data into tables people can trust.', true],
    ['Every report used to mean pulling files by hand, cleaning the same columns again and hoping nothing broke overnight.', false],
    ['So I build pipelines that do it on schedule: ingested, checked, modelled and served.', true],
  ],
}

export const STEPS = [
  { n: 1, title: 'Ingest it', text: 'Pull data from APIs, files and databases on a schedule, with retries and alerts.', tone: 'lav' },
  { n: 2, title: 'Check it', text: 'Validate every run for nulls, duplicates and schema drift before it moves on.', tone: 'yel' },
  { n: 3, title: 'Serve it', text: 'Model it for the questions people ask, in a warehouse or a dashboard.', tone: 'ink' },
]

export const PROJECTS = [
  {
    id: 'fund-pipeline',
    no: '01',
    title: 'Azure Mutual Fund Data Pipeline',
    short: 'Mutual fund pipeline',
    kind: 'Data engineering',
    status: 'In progress',
    tone: 'dark',
    summary:
      'A daily pipeline that takes the mutual fund NAV data AMFI publishes and turns it into a star schema in Azure SQL for fund performance and returns analysis.',
    problem:
      'AMFI publishes the net asset value of Indian mutual fund schemes every day as a flat file. It is raw and unforgiving: a missed day, a duplicated row or a renamed column quietly breaks every analysis built on top of it.',
    built: [
      ['Ingest', 'Azure Data Factory pulls the AMFI NAV feed on a daily trigger into ADLS Gen2, with retries and failure alerts.'],
      ['Bronze', 'Files land exactly as they arrived, so any run can be traced back to its source.'],
      ['Silver', 'PySpark on Databricks types and cleans the data, removing nulls and duplicates and catching schema drift.'],
      ['Gold', 'Aggregations for fund performance and returns analysis.'],
      ['Serve', 'A star schema warehouse in Azure SQL, ready for BI tools.'],
      ['Test', 'Data quality checks run as tests in GitHub Actions CI on every change.'],
    ],
    decisions: [
      ['Medallion layers', 'Keeping raw, clean and aggregated data apart means a bad transform can be fixed and rerun without fetching the source again.'],
      ['Checks as tests', 'Null, duplicate and schema drift checks run in CI, so a change that would break the data fails before it ships.'],
      ['Star schema', 'Facts and dimensions keep analytical queries simple and fast for whoever builds the reports.'],
    ],
    results: [
      ['Daily', 'scheduled, orchestrated runs'],
      ['3', 'medallion layers'],
      ['3', 'kinds of data checks in CI'],
    ],
    stack: ['Azure Data Factory', 'Databricks', 'PySpark', 'ADLS Gen2', 'Azure SQL', 'GitHub Actions'],
  },
  {
    id: 'churn',
    no: '02',
    title: 'Customer Churn Prediction',
    short: 'Churn prediction',
    kind: 'Machine learning',
    status: 'Shipped',
    tone: 'light',
    summary:
      'A model that predicts which telecom customers are likely to leave, and a ranked list of the reasons that matter most, turned into retention advice.',
    problem:
      'Keeping a customer costs less than winning a new one, but only if you know who is about to leave and why. The data: 7,032 telecom customer records with contract, billing and service details.',
    built: [
      ['Clean', 'Prepared the 7,032 records for modelling: fixed types and encoded the categorical columns.'],
      ['Engineer', 'Built 30 features from the raw columns.'],
      ['Train', 'Trained and evaluated a classifier with Scikit-learn on a held-out test set.'],
      ['Explain', 'Ranked the top 10 churn drivers and charted them with Matplotlib.'],
      ['Recommend', 'Turned those drivers into customer retention recommendations.'],
    ],
    decisions: [
      ['Explain, not just predict', 'A score alone does not tell a team what to do. Ranking the drivers made the model useful to the people acting on it.'],
      ['Held-out test set', 'Accuracy is reported on data the model never saw while training.'],
    ],
    results: [
      ['78.75%', 'test accuracy'],
      ['30', 'engineered features'],
      ['10', 'churn drivers ranked'],
    ],
    stack: ['Python', 'Pandas', 'Scikit-learn', 'Matplotlib'],
  },
  {
    id: 'sales',
    no: '03',
    title: 'Sales & Customer Insights Dashboard',
    short: 'Sales dashboard',
    kind: 'Business intelligence',
    status: 'Jun 2025',
    tone: 'dark',
    summary:
      'A Power BI dashboard that replaced hand-built reports with one place to see sales and customer trends.',
    problem:
      'Reporting meant pulling numbers together in Excel by hand every cycle. It was slow, easy to get wrong, and the people making decisions had to wait for it.',
    built: [
      ['Model', 'Shaped the sales and customer data with SQL into a model Power BI can slice.'],
      ['Measure', 'Wrote DAX measures for the figures the team reports on.'],
      ['Design', 'Built dashboard pages for sales and customer insights.'],
      ['Replace', 'Swapped the manual Excel reports for the live dashboard.'],
    ],
    decisions: [
      ['Measures in DAX', 'One definition per number, so every page agrees.'],
      ['Self-serve', 'People filter the view they need instead of asking for another report.'],
    ],
    results: [
      ['60%', 'less manual reporting'],
      ['25%', 'better decision accuracy'],
    ],
    stack: ['Power BI', 'DAX', 'SQL', 'Excel'],
  },
]

export const TOOLKIT = [
  'Python', 'SQL', 'PySpark', 'Azure Data Factory', 'Databricks', 'ADLS Gen2', 'Microsoft Fabric', 'Azure SQL',
  'AWS S3', 'AWS EC2', 'Docker', 'GitHub Actions', 'PostgreSQL', 'MongoDB', 'Power BI', 'DAX', 'Pandas', 'NumPy',
]

export const SKILLS = [
  { title: 'Languages', items: ['Python', 'Pandas', 'NumPy', 'PySpark', 'Beautiful Soup', 'SQL (Advanced)', 'Java'] },
  { title: 'Data engineering', items: ['ETL pipelines', 'Data ingestion', 'Validation', 'Data modeling', 'Warehousing', 'Lakehouse', 'Medallion architecture'] },
  { title: 'Cloud and DevOps', items: ['AWS EC2', 'AWS S3', 'Azure', 'Microsoft Fabric', 'Docker', 'Git', 'GitHub Actions'] },
  { title: 'Databases and BI', items: ['PostgreSQL', 'MongoDB', 'Power BI', 'DAX', 'Excel (Advanced)', 'Matplotlib'] },
  { title: 'Web and mobile', items: ['React', 'React Native', 'Next.js'] },
]

export const EXPERIENCE = [
  {
    role: 'Data Engineer',
    company: 'Cling Infotech',
    period: 'Since Jul 2026',
    current: true,
    points: [
      'Own ARCAS Finances end to end: a live finance platform serving ~120 employees and ~200 monthly customers.',
      'Set up GitHub Actions CI/CD to AWS EC2, with Dockerized PostgreSQL and S3 document storage.',
      'Model ARCAS data in PostgreSQL with structured schemas and optimized SQL; present client demos.',
      'Built Python ETL scripts to extract, validate and load REST API data into PostgreSQL and MongoDB.',
      'Managed MongoDB data for the Wattpick mobile (React Native) and web (Next.js) apps.',
      'Integrated Tenlyx SMS/OTP services into Sosso Cabs, a cab-booking app in Guinea.',
    ],
  },
  {
    role: 'Trainee',
    company: 'Infosys',
    period: 'Feb to Jun 2026',
    points: ['Trained in Java and Advanced SQL, focusing on RDBMS concepts and production-grade solutions.'],
  },
  {
    role: 'Data Operations Intern',
    company: 'Datakalp Pvt. Ltd.',
    period: 'May 2024 to May 2025',
    points: [
      'Built data ingestion and preprocessing pipelines from databases, APIs and files for HAIgeine.',
      'Enhanced a real-time production dashboard for Britannia Industries and prepared Excel reports.',
      'Built Python automation scripts for data extraction and anomaly detection, documented under QA.',
      'Supported Azure data migration: provisioning VMs and validating dataset integrity after transfer.',
    ],
  },
]

export const CERTS = [
  { name: 'Fabric Data Engineer Associate', code: 'DP-700', issuer: 'Microsoft', highlight: true },
  { name: 'Azure Fundamentals', code: 'AZ-900', issuer: 'Microsoft' },
  { name: 'Python Essentials 1', issuer: 'Cisco' },
  { name: 'Networking Essentials', issuer: 'Cisco' },
  { name: 'SQL & Python Basics', issuer: 'HackerRank' },
]

export const EDUCATION = { degree: 'B.Tech, Information Technology', school: 'Manipal University Jaipur', period: '2021 to 2025' }
