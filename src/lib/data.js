export const PROFILE = {
  name: 'Shivam Rai',
  role: 'Data Engineer',
  location: 'Delhi, India',
  email: 'shivamrai2901@gmail.com',
  phone: '+91-8090370567',
  linkedin: 'https://www.linkedin.com/in/shivam-rai-454a15248',
  github: 'https://github.com/Shivamrai2901',
  kaggle: 'https://www.kaggle.com/shivamrai2901',
  resume: '/Shivam_Rai_Resume.pdf',
  summary:
    'Data engineer with 1+ years building ETL pipelines and production data systems on AWS and Azure. I own a live finance platform end to end, from Dockerized PostgreSQL and S3 to GitHub Actions CI/CD. Skilled in Python, SQL and PySpark; certified Fabric Data Engineer Associate (DP-700).',
}

export const ROTATING = ['ETL pipelines', 'lakehouses', 'CI/CD for data', 'production data systems', 'star-schema warehouses']

export const STATS = [
  { value: '1+', label: 'Years shipping data systems' },
  { value: '~200', label: 'Monthly customers on a platform I own' },
  { value: '3', label: 'Companies, intern to engineer' },
  { value: 'DP-700', label: 'Fabric Data Engineer Associate' },
]

export const SKILLS = [
  { title: 'Languages', icon: 'code', items: ['Python', 'Pandas', 'NumPy', 'PySpark', 'Beautiful Soup', 'SQL (Advanced)', 'Java'] },
  { title: 'Data Engineering', icon: 'workflow', items: ['ETL pipelines', 'Data ingestion', 'Validation', 'Data modeling', 'Warehousing', 'Lakehouse', 'Medallion architecture'] },
  { title: 'Cloud & DevOps', icon: 'cloud', items: ['AWS EC2', 'AWS S3', 'Azure', 'Microsoft Fabric', 'Docker', 'Git', 'GitHub Actions'] },
  { title: 'Databases & BI', icon: 'database', items: ['PostgreSQL', 'MongoDB', 'Power BI', 'DAX', 'Excel (Advanced)', 'Matplotlib'] },
  { title: 'Web & Mobile', icon: 'layers', items: ['React', 'React Native', 'Next.js'] },
]

export const MARQUEE = ['Python', 'SQL', 'PySpark', 'Azure Data Factory', 'Databricks', 'ADLS Gen2', 'Microsoft Fabric', 'AWS', 'Docker', 'PostgreSQL', 'MongoDB', 'GitHub Actions', 'Power BI', 'Pandas']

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
    tags: ['AWS', 'Docker', 'PostgreSQL', 'MongoDB', 'CI/CD'],
  },
  {
    role: 'Trainee',
    company: 'Infosys',
    period: 'Feb to Jun 2026',
    points: ['Trained in Java and Advanced SQL, focusing on RDBMS concepts and production-grade solutions.'],
    tags: ['Java', 'Advanced SQL', 'RDBMS'],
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
    tags: ['Python', 'Azure', 'Dashboards', 'Automation'],
  },
]

export const FEATURED = {
  title: 'Azure Mutual Fund Data Pipeline',
  status: 'In progress',
  stack: ['ADF', 'Databricks', 'PySpark', 'ADLS Gen2', 'Azure SQL', 'GitHub Actions'],
  points: [
    'Daily pipeline ingesting AMFI NAV data via Azure Data Factory into ADLS Gen2.',
    'PySpark on Databricks across bronze, silver and gold layers.',
    'Data-quality checks for nulls, duplicates and schema drift, tested in GitHub Actions CI.',
    'Star-schema warehouse in Azure SQL for fund performance and returns analysis.',
    'Orchestrated end to end in ADF with scheduled triggers, retries and failure alerts.',
  ],
  flow: [
    { label: 'AMFI NAV', sub: 'Source API' },
    { label: 'Data Factory', sub: 'Ingest · Orchestrate' },
    { label: 'Bronze', sub: 'Raw · ADLS Gen2' },
    { label: 'Silver', sub: 'Cleaned · PySpark' },
    { label: 'Gold', sub: 'Aggregated' },
    { label: 'Azure SQL', sub: 'Star schema' },
  ],
}

export const PROJECTS = [
  {
    title: 'Customer Churn Prediction',
    stack: ['Python', 'Pandas', 'Scikit-learn', 'Matplotlib'],
    metric: { value: '78.75%', label: 'test accuracy' },
    points: [
      'Engineered 30 features from 7,032 telecom records.',
      'Identified the top 10 churn drivers and turned them into customer-retention recommendations.',
    ],
  },
  {
    title: 'Sales & Customer Insights Dashboard',
    stack: ['Power BI', 'DAX', 'SQL', 'Excel'],
    metric: { value: '−60%', label: 'manual reporting' },
    points: ['Power BI dashboard that improved decision accuracy by 25% and cut manual reporting by 60%.'],
    date: 'Jun 2025',
  },
  {
    title: 'ARCAS Finances Platform',
    stack: ['PostgreSQL', 'Docker', 'AWS EC2', 'S3', 'GitHub Actions'],
    metric: { value: '~200', label: 'monthly customers' },
    points: ['Production finance platform I own end to end: schema design, CI/CD, storage and client demos.'],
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
