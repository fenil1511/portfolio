import {
  Award,
  BarChart3,
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  Mail,
  UserRound,
} from 'lucide-react'
import { PROJECTS } from '../data/portfolioData'
import { AboutApp } from './About/AboutApp'
import { CertificatesApp } from './Certificates/CertificatesApp'
import { ContactApp } from './Contact/ContactApp'
import { EducationApp } from './Education/EducationApp'
import { ExperienceApp } from './Experience/ExperienceApp'
import { ProjectDetailApp } from './Projects/ProjectDetailApp'
import { ProjectsApp } from './Projects/ProjectsApp'
import { ResumeApp } from './Resume/ResumeApp'
import { SkillsApp } from './Skills/SkillsApp'

const PROJECT_DETAIL_APPS = PROJECTS.map((project) => ({
  id: `project-${project.id}`,
  title: project.title,
  dockLabel: project.title,
  subtitle: project.shortSummary,
  category: project.type,
  icon: FolderKanban,
  gradient: 'linear-gradient(145deg, #6366f1 0%, #4338ca 55%, #312e81 100%)',
  accent: '#818cf8',
  defaultSize: { width: 680, height: 520 },
  hiddenFromMenu: true,
  fallbackOrigin: 'dock-projects',
  project,
  component: ProjectDetailApp,
}))

export const CORE_APPLICATIONS = [
  {
    id: 'about',
    title: 'About Me',
    dockLabel: 'About',
    subtitle: 'Profile, focus areas, and analytical toolkit.',
    category: 'Profile',
    icon: UserRound,
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #2563eb 55%, #1d4ed8 100%)',
    accent: '#38bdf8',
    defaultSize: { width: 760, height: 555 },
    component: AboutApp,
  },
  {
    id: 'projects',
    title: 'Projects',
    dockLabel: 'Projects',
    subtitle: 'Dashboards and data cleaning projects.',
    category: 'Analytics',
    icon: FolderKanban,
    gradient: 'linear-gradient(145deg, #818cf8 0%, #4f46e5 55%, #3730a3 100%)',
    accent: '#818cf8',
    defaultSize: { width: 900, height: 590 },
    component: ProjectsApp,
  },
  {
    id: 'certificates',
    title: 'Certificates',
    dockLabel: 'Certificates',
    subtitle: 'Certificate documents and completion PDFs.',
    category: 'Credentials',
    icon: Award,
    gradient: 'linear-gradient(145deg, #fbbf24 0%, #d97706 55%, #92400e 100%)',
    accent: '#fbbf24',
    defaultSize: { width: 920, height: 610 },
    fallbackOrigin: 'desktop-certificates',
    component: CertificatesApp,
  },
  {
    id: 'education',
    title: 'Education',
    dockLabel: 'Education',
    subtitle: 'AURO University — Master of Science in Information Technology (M.Sc. IT).',
    category: 'Academic',
    icon: GraduationCap,
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #0284c7 55%, #0c4a6e 100%)',
    accent: '#38bdf8',
    defaultSize: { width: 780, height: 530 },
    fallbackOrigin: 'desktop-education',
    component: EducationApp,
  },
  {
    id: 'experience',
    title: 'Experience',
    dockLabel: 'Experience',
    subtitle: 'Internship and practical data analysis experience.',
    category: 'Experience',
    icon: Briefcase,
    gradient: 'linear-gradient(145deg, #818cf8 0%, #4f46e5 55%, #312e81 100%)',
    accent: '#818cf8',
    defaultSize: { width: 760, height: 515 },
    fallbackOrigin: 'desktop-experience',
    component: ExperienceApp,
  },
  {
    id: 'skills',
    title: 'Skills',
    dockLabel: 'Skills',
    subtitle: 'SQL, Python, Pandas, Excel, Power BI, and data preparation.',
    category: 'Capabilities',
    icon: BarChart3,
    gradient: 'linear-gradient(145deg, #2dd4bf 0%, #0d9488 55%, #115e59 100%)',
    accent: '#2dd4bf',
    defaultSize: { width: 880, height: 455 },
    component: SkillsApp,
  },
  {
    id: 'resume',
    title: 'Resume',
    dockLabel: 'Resume',
    subtitle: 'View and download resume documents.',
    category: 'Document',
    icon: FileText,
    gradient: 'linear-gradient(145deg, #cbd5e1 0%, #64748b 55%, #334155 100%)',
    accent: '#cbd5e1',
    defaultSize: { width: 900, height: 620 },
    fallbackOrigin: 'desktop-resume',
    component: ResumeApp,
  },
  {
    id: 'contact',
    title: 'Contact',
    dockLabel: 'Contact',
    subtitle: 'Reach out regarding entry-level roles or collaborations.',
    category: 'Connect',
    icon: Mail,
    gradient: 'linear-gradient(145deg, #60a5fa 0%, #0284c7 55%, #0369a1 100%)',
    accent: '#60a5fa',
    defaultSize: { width: 620, height: 448 },
    component: ContactApp,
  },
]

export const APPLICATIONS = [...CORE_APPLICATIONS, ...PROJECT_DETAIL_APPS]

export const APPLICATIONS_BY_ID = Object.fromEntries(
  APPLICATIONS.map((app) => [app.id, app]),
)
