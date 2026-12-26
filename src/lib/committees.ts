export interface ProgramItem {
  slug: string
  name: string
  summary: string
}

export const PROGRAMS: ProgramItem[] = [
  {
    slug: 'yaca',
    name: 'Youth, Young Adult and Collegiate Affairs (YACA)',
    summary:
      'Chaired by the Third Vice President, implements NCNW’s youth, young adult, and collegiate initiatives locally. The Youth Group falls under this program.',
  },
  {
    slug: 'social-justice',
    name: 'Social Justice',
    summary:
      'Implements NCNW’s social justice initiatives locally through education, advocacy, and community engagement.',
  },
  {
    slug: 'community-service',
    name: 'Community Service',
    summary:
      'Plans monthly community service projects throughout the program year to address community needs and encourage member participation.',
  },
  {
    slug: 'good-health-wins',
    name: 'Good Health WINS',
    summary:
      'Promotes health equity and informed family medical decision-making, reduces COVID-19-related stigma and implicit bias, increases awareness of and access to testing, and advances health equity among healthcare providers and community stakeholders.',
  },
]

export interface CommitteeInfo {
  slug: string
  name: string
  description: string
  isConfidential?: boolean
}

export const STANDING_COMMITTEES: CommitteeInfo[] = [
  {
    slug: 'executive-committee',
    name: 'Executive Committee',
    description: 'Section leadership, strategic direction, and executive coordination.',
    isConfidential: true,
  },
  {
    slug: 'program',
    name: 'Program Committee',
    description: 'Programs, workshops, community events, and partnerships.',
  },
  {
    slug: 'good-health-wins',
    name: 'Good Health WINS',
    description: 'Health equity, immunization education, and community wellness.',
  },
  {
    slug: 'membership',
    name: 'Membership',
    description: 'Recruitment, engagement, recognition, and member retention.',
  },
  {
    slug: 'yaca',
    name: 'YACA',
    description: 'Youth, young adult, and collegiate initiatives.',
  },
  {
    slug: 'social-justice',
    name: 'Social Justice',
    description: 'Education, advocacy, and civic engagement campaigns.',
  },
  {
    slug: 'community-service',
    name: 'Community Service',
    description: 'Monthly service projects and volunteer outreach.',
  },
  {
    slug: 'resource-development',
    name: 'Resource Development',
    description: 'Fundraising, grants, and sponsor highlights.',
  },
  {
    slug: 'international-affairs',
    name: 'International Affairs',
    description: 'International programs and educational initiatives.',
  },
  {
    slug: 'website-and-social-media',
    name: 'Website and Social Media',
    description: 'Digital communications, website updates, and social outreach.',
  },
  {
    slug: 'bylaws',
    name: 'Bylaws',
    description: 'Governance review and confidential bylaw amendments.',
    isConfidential: true,
  },
  {
    slug: 'audit',
    name: 'Audit',
    description: 'Financial accountability and restricted audit records.',
    isConfidential: true,
  },
]

export function getCommitteeBySlug(slug: string): CommitteeInfo | undefined {
  return STANDING_COMMITTEES.find((c) => c.slug === slug)
}
