export const PROFILE = {
  name: 'Fenil Patel',
  role: 'Data Analyst | SQL • Python • Power BI • Excel',
  summary:
    'Focused on transforming raw, messy datasets into clean, reliable, and easy-to-understand insights using SQL, Python, Pandas, Excel, and Power BI.',
  careerNote:
    'Building practical end-to-end analytics projects spanning data cleaning, transformation, exploratory analysis, and dashboard reporting while preparing for entry-level data analyst roles.',
}

export const EDUCATION = [
  {
    id: 'auro-university-mit',
    institution: 'AURO University',
    degree: "Master's in Information Technology",
    summary:
      'Graduate academic program building a foundation in information technology, structured data handling, and analytical problem-solving.',
  },
]

export const SOCIAL_LINKS = {
  github: {
    handle: '@fenil1511',
    url: 'https://github.com/fenil1511',
  },
  linkedin: {
    handle: 'in/fenil-patel-',
    url: 'https://www.linkedin.com/in/fenil-patel-/',
  },
  whatsapp: {
    displayNumber: '+91 9016468138',
    url: 'https://wa.me/919016468138',
  },
}

export const EXPERIENCE = {
  heading: 'Experience',
  summary:
    'Hands-on data analysis experience focused on cleaning datasets, SQL querying, Python analysis, and interactive dashboards.',
  roles: [
    {
      id: 'karon-infotech-intern',
      title: 'Data Analyst Intern',
      company: 'Karon Infotech',
      period: 'January 2024 – July 2024 (6 months)',
      certificateId: 'karon-infotech-internship',
      highlights: [
        'Performed data collection, validation, and cleaning on structured datasets.',
        'Identified duplicate records and handled missing values and formatting inconsistencies.',
        'Applied data transformation and exploratory analysis using Python and Pandas.',
        'Wrote SQL queries to extract, filter, and analyze structured data.',
        'Built interactive dashboards and visual reports using Power BI and Excel.',
      ],
    },
  ],
}

export const SKILL_CATEGORIES = [
  {
    id: 'programming',
    title: 'Programming and Data Analysis',
    description: 'Scripting, tabular manipulation, and structured pattern discovery.',
    accent: '#38bdf8',
    skills: [
      {
        name: 'Python',
        detail: 'Writing scripts for structured data workflows and analysis tasks.',
      },
      {
        name: 'Pandas',
        detail: 'Filtering, grouping, reshaping, and preparing tabular datasets.',
      },
      {
        name: 'Exploratory Data Analysis',
        detail: 'Inspecting distributions, trends, anomalies, and relationships in data.',
      },
    ],
  },
  {
    id: 'database',
    title: 'Database and Querying',
    description: 'Extracting, filtering, and aggregating structured records.',
    accent: '#818cf8',
    skills: [
      {
        name: 'SQL',
        detail: 'Querying relational data with joins, filters, aggregations, and summaries.',
      },
    ],
  },
  {
    id: 'visualization',
    title: 'Data Visualization',
    description: 'Communicating findings through clear, structured visual reporting.',
    accent: '#2dd4bf',
    skills: [
      {
        name: 'Power BI',
        detail: 'Designing interactive dashboards for clear metric exploration.',
      },
      {
        name: 'Data Visualization',
        detail: 'Choosing clear charts and layouts that highlight key takeaways.',
      },
    ],
  },
  {
    id: 'preparation',
    title: 'Data Preparation',
    description: 'Cleaning, standardizing, and validating raw source data before analysis.',
    accent: '#a78bfa',
    skills: [
      {
        name: 'Excel',
        detail: 'Organizing spreadsheets, formulas, lookups, and structured summaries.',
      },
      {
        name: 'Data Cleaning',
        detail: 'Handling missing values, duplicates, and inconsistent formatting.',
      },
      {
        name: 'Data Transformation',
        detail: 'Standardizing columns, types, and schemas for downstream reporting.',
      },
    ],
  },
]

export const ALL_SKILLS = SKILL_CATEGORIES.flatMap((category) =>
  category.skills.map((skill) => skill.name),
)

export const PROJECTS = [
  {
    id: 'customer-review-cleaning',
    title: 'Customer Reviews Data Cleaning Using Python & Pandas',
    type: 'Python Data Cleaning',
    categoryLabel: 'Python · Data Cleaning',
    status: 'Data Cleaning & Preprocessing',
    shortSummary:
      'Cleaned a raw customer reviews dataset using Python and Pandas — handling duplicates, missing values, inconsistent text, invalid ratings, date formats, and merging product master data.',
    technologies: ['Python', 'Pandas', 'NumPy', 'Regex'],
    detailsHeading: 'Key Work',
    findings: [
      'Duplicate detection and removal.',
      'Text standardization and inconsistent value correction.',
      'Numerical and date format conversion.',
      'Rating, discount, and customer data validation.',
      'Merging customer reviews with product master data.',
      'Refund data cleaning and validation.',
    ],
    output: 'customer_reviews_cleaned.csv',
    previewImage: null,
    repoUrl: 'https://github.com/fenil1511/Customer-Review-Analyst',
  },
  {
    id: 'inventory-management-cleaning',
    title: 'Inventory Management Data Cleaning Using Python & Pandas',
    type: 'Python Data Cleaning',
    categoryLabel: 'Python · Data Cleaning',
    status: 'Data Cleaning & Preprocessing',
    shortSummary:
      'Cleaned and transformed a multi-table inventory dataset covering transactions, products, suppliers, and warehouses with business-rule validation and joined reference tables.',
    technologies: ['Python', 'Pandas', 'NumPy', 'Regex', 'CSV Processing'],
    detailsHeading: 'Key Work',
    findings: [
      'Identified duplicate product IDs and removed duplicate product records.',
      'Standardized transaction types, product IDs, supplier IDs, and warehouse IDs.',
      'Validated transaction quantities, prices, and stock values.',
      'Handled missing transaction amounts using quantity and unit price.',
      'Joined product reference data with transaction records.',
    ],
    output: 'Cleaned and structured CSV datasets ready for analysis.',
    previewImage: null,
    repoUrl: 'https://github.com/fenil1511/Inventory-Analyst',
  },
  {
    id: 'zomato-analytics-dashboard',
    title: 'Zomato Data Analytics Dashboard',
    type: 'Power BI',
    categoryLabel: 'Power BI · Data Analytics',
    status: 'Dashboard & Analytics',
    shortSummary:
      'Interactive two-page Power BI dashboard analyzing restaurant performance, customer behavior, order distribution, revenue metrics, and customer segmentation.',
    technologies: ['Power BI', 'DAX', 'Power Query'],
    detailsHeading: 'Key Features',
    findings: [
      'Restaurant and business performance overview.',
      'Revenue and average cost analysis.',
      'Table booking and delivery performance.',
      'Restaurant ratings and customer votes.',
      'Customer segmentation: New, Premium, and Returning.',
      'Geographic customer distribution.',
      'Monthly customer signup and activity trends.',
      'Star Schema data model.',
    ],
    dashboardPages: [
      'Restaurant & Business Analytics',
      'Customer Behavior & Segmentation',
    ],
    previewImage: null,
    repoUrl: 'https://github.com/fenil1511/Zomato-PowerBI-Analysis',
  },
  {
    id: 'uber-analytics-dashboard',
    title: 'Uber Data Analytics Dashboard',
    type: 'Power BI',
    categoryLabel: 'Power BI · Data Analytics',
    status: 'Dashboard & Analytics',
    shortSummary:
      'Interactive Power BI dashboard analyzing ride-hailing bookings, revenue, customer trends, vehicle efficiency, and payment behavior through dynamic KPIs.',
    technologies: ['Power BI', 'DAX', 'Power Query'],
    metrics: [
      { label: 'Total Bookings', value: '149K' },
      { label: 'Total Revenue', value: '51.85M' },
      { label: 'Total Customers', value: '104K' },
      { label: 'Leading Vehicle', value: 'Auto (~33K)' },
    ],
    detailsHeading: 'Key Features',
    findings: [
      'UPI and Cash represent the majority of payment transactions.',
      'Interactive landing page and dashboard navigation.',
      'Booking completion and cancellation analysis.',
      'Monthly booking trends.',
      'Vehicle-wise performance analysis.',
      'Revenue and payment method analysis.',
      'Field Parameters for Month and Quarter views.',
      'Dynamic Top N ranking and filtering.',
      'KPI cards and matrix sparklines.',
    ],
    previewImage: null,
    repoUrl: 'https://github.com/fenil1511/Uber-PowerBI-Analysis',
  },
]

export const TECHNICAL_HIGHLIGHTS = [
  {
    title: 'Structured Data Preparation',
    description: 'Turning raw spreadsheets and exported tables into clean, consistent datasets.',
    skills: ['Data Cleaning', 'Data Transformation', 'Excel'],
  },
  {
    title: 'Analysis & Exploration',
    description: 'Investigating patterns, data quality, and distributions with Python and Pandas.',
    skills: ['Python', 'Pandas', 'Exploratory Data Analysis'],
  },
  {
    title: 'Querying & Data Access',
    description: 'Using SQL to retrieve, join, and summarize relational records accurately.',
    skills: ['SQL'],
  },
  {
    title: 'Visual Reporting',
    description: 'Building clear dashboards that help stakeholders interpret key trends.',
    skills: ['Power BI', 'Data Visualization'],
  },
]
