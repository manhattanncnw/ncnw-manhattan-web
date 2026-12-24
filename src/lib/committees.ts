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
    slug: 'international-affairs',
    name: 'International Affairs',
    summary:
      'Implements NCNW’s international programs and initiatives locally.',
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
