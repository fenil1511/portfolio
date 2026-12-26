import deloittePdf from '../assets/certificate/Deloitte_Data_Analytics_Job_Simulation.pdf?url'
import deloittePreview from '../assets/certificate/previews/Deloitte_Data_Analytics_Job_Simulation.png'
import karonInternshipPng from '../assets/certificate/Karon_Infotech_Data_Analyst_Internship.png'
import tataPdf from '../assets/certificate/Tata_Data_Visualisation_Forage.pdf?url'
import tataPreview from '../assets/certificate/previews/Tata_Data_Visualisation_Forage.png'

export const CERTIFICATES = [
  {
    id: 'karon-infotech-internship',
    title: 'Data Analyst Internship',
    issuer: 'Karon Infotech',
    date: 'January 2024 – July 2024',
    skills: ['Data Collection', 'Data Cleaning', 'Dashboard Development'],
    thumbnail: karonInternshipPng,
    file: karonInternshipPng,
    downloadName: 'Karon-Infotech-Data-Analyst-Internship-Certificate.png',
    verifyLink: null,
  },
  {
    id: 'deloitte-data-analytics',
    title: 'Data Analytics Job Simulation',
    issuer: 'Deloitte',
    date: 'October 2026',
    skills: ['Data Analysis', 'Forensic Technology'],
    thumbnail: deloittePreview,
    file: deloittePdf,
    downloadName: 'Deloitte-Data-Analytics-Job-Simulation-Certificate.pdf',
    verifyLink: null,
  },
  {
    id: 'tata-data-visualisation',
    title: 'Data Visualisation: Empowering Business with Effective Insights',
    issuer: 'Tata (via Forage)',
    date: 'October 2026',
    skills: [
      'Business Scenario Framing',
      'Choosing Visuals',
      'Creating Visuals',
      'Communicating Insights',
    ],
    thumbnail: tataPreview,
    file: tataPdf,
    downloadName: 'Tata-Forage-Data-Visualisation-Certificate.pdf',
    verifyLink: null,
  },
]
