import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function formatIcsDate(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

function escapeIcs(text: string) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

export async function GET() {
  const supabase = await createClient()

  const { data: events, error } = await supabase
    .from('events')
    .select('id, title, description, event_date, end_date, location, committee_name')
    .eq('status', 'published')
    .order('event_date', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NCNW Manhattan Section//Member Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:NCNW Manhattan Section Calendar',
  ]

  for (const ev of events ?? []) {
    const start = formatIcsDate(ev.event_date)
    const endIso =
      ev.end_date ||
      new Date(new Date(ev.event_date).getTime() + 90 * 60 * 1000).toISOString()
    const end = formatIcsDate(endIso)

    lines.push('BEGIN:VEVENT')
    lines.push(`UID:${ev.id}@manhattanncnw.org`)
    lines.push(`DTSTAMP:${formatIcsDate(new Date().toISOString())}`)
    lines.push(`DTSTART:${start}`)
    lines.push(`DTEND:${end}`)
    lines.push(`SUMMARY:${escapeIcs(ev.title)}`)
    if (ev.location) lines.push(`LOCATION:${escapeIcs(ev.location)}`)
    const descParts = [
      ev.committee_name ? `Committee: ${ev.committee_name}` : 'Section-Wide Event',
      ev.description || '',
    ].filter(Boolean)
    lines.push(`DESCRIPTION:${escapeIcs(descParts.join('\n'))}`)
    lines.push('END:VEVENT')
  }

  lines.push('END:VCALENDAR')

  return new NextResponse(lines.join('\r\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="ncnw-manhattan-calendar.ics"',
      'Cache-Control': 'no-store',
    },
  })
}
