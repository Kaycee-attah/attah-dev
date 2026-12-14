import type { Metadata } from 'next'
import CaseStudyPage from '@/components/pages/CaseStudyPage'
import { hmsCaseStudy } from '@/lib/data/casestudies'

export const metadata: Metadata = {
  title: 'Oneflare Chekka: Hotel Operations Platform',
  description:
    'Case study: building Chekka, the hotel operations platform at Oneflare Technologies. Works offline, permissions down to single buttons, its own payments wallet and 21 report pages.',
}

export default function HMSPage() {
  return <CaseStudyPage study={hmsCaseStudy} />
}