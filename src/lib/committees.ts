export interface ProgramItem {
  slug: string
  name: string
  type: 'Program'
  summary: string
}

// Placeholder list — update names and descriptions anytime
export const COMMITTEES: ProgramItem[] = [
  {
    slug: 'program',
    name: 'Core Programs',
    type: 'Program',
    summary: 'Plans and coordinates section-wide educational, cultural, and community programs.',
  },
  {
    slug: 'good-health-wins',
    name: 'Good Health WINS',
    type: 'Program',
    summary: 'Advances health equity, wellness education, and neighborhood outreach.',
  },
  {
    slug: 'membership',
    name: 'Membership',
    type: 'Program',
    summary: 'Leads recruitment, onboarding, recognition, and member retention.',
  },
  {
    slug: 'community-service',
    name: 'Community Service',
    type: 'Program',
    summary: 'Organizes hands-on volunteer drives and local neighborhood partnerships.',
  },
  {
    slug: 'yaca',
    name: 'YACA (Youth & Collegiate)',
    type: 'Program',
    summary: 'Supports youth, young adults, and collegiate members through leadership and service.',
  },
  {
    slug: 'fundraising',
    name: 'Fundraising & Finance',
    type: 'Program',
    summary: 'Coordinates fundraising initiatives and financial stewardship for the section.',
  },
  {
    slug: 'hospitality',
    name: 'Hospitality',
    type: 'Program',
    summary: 'Welcomes members, guests, and partners at meetings and section events.',
  },
  {
    slug: 'social-media-tech',
    name: 'Website & Social Media',
    type: 'Program',
    summary: 'Manages the section website, digital communications, and member portal.',
  },
  {
    slug: 'public-relations',
    name: 'Public Relations & Advocacy',
    type: 'Program',
    summary: 'Amplifies section initiatives, civic engagement, and community advocacy.',
  },
  {
    slug: 'historian-archives',
    name: 'Historian & Archives',
    type: 'Program',
    summary: 'Preserves Manhattan Section history, records, and milestones.',
  },
]
