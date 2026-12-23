export interface CommitteeItem {
  slug: string
  name: string
  type: 'Standing Committee' | 'Subcommittee' | 'Initiative'
  summary: string
}

// Placeholder list — update names, types, and descriptions anytime
export const COMMITTEES: CommitteeItem[] = [
  {
    slug: 'program',
    name: 'Program Committee',
    type: 'Standing Committee',
    summary: 'Plans and coordinates section-wide educational, cultural, and community programs.',
  },
  {
    slug: 'good-health-wins',
    name: 'Good Health WINS',
    type: 'Subcommittee',
    summary: 'Advances health equity, wellness education, and neighborhood outreach.',
  },
  {
    slug: 'membership',
    name: 'Membership Committee',
    type: 'Standing Committee',
    summary: 'Leads recruitment, onboarding, recognition, and member retention.',
  },
  {
    slug: 'community-service',
    name: 'Community Service',
    type: 'Standing Committee',
    summary: 'Organizes hands-on volunteer drives and local neighborhood partnerships.',
  },
  {
    slug: 'yaca',
    name: 'YACA (Youth & Collegiate)',
    type: 'Subcommittee',
    summary: 'Supports youth, young adults, and collegiate members through leadership and service.',
  },
  {
    slug: 'fundraising',
    name: 'Fundraising & Finance',
    type: 'Standing Committee',
    summary: 'Coordinates fundraising initiatives and financial stewardship for the section.',
  },
  {
    slug: 'hospitality',
    name: 'Hospitality',
    type: 'Standing Committee',
    summary: 'Welcomes members, guests, and partners at meetings and section events.',
  },
  {
    slug: 'social-media-tech',
    name: 'Website & Social Media',
    type: 'Standing Committee',
    summary: 'Manages the section website, digital communications, and member portal.',
  },
  {
    slug: 'public-relations',
    name: 'Public Relations & Advocacy',
    type: 'Standing Committee',
    summary: 'Amplifies section initiatives, civic engagement, and community advocacy.',
  },
  {
    slug: 'historian-archives',
    name: 'Historian & Archives',
    type: 'Standing Committee',
    summary: 'Preserves Manhattan Section history, records, and milestones.',
  },
]
