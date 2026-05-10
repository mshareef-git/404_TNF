/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Verdict = 'True' | 'False' | 'Misleading' | 'Needs Context';

export interface Expert {
  id: string;
  name: string;
  role: string;
  avatar: string;
  verified: boolean;
  notes?: string;
  stance: 'Agree' | 'Disagree' | 'Neutral';
  institution: string;
}

export interface Claim {
  id: string;
  text: string;
  verdict: Verdict;
  trustScore: number;
  emotionalScore: number;
  sources: string[];
  experts: Expert[];
  region?: string;
  timestamp: string;
  tags: string[];
  severity: 'Low' | 'Medium' | 'High';
  explanation: string;
  evidence: string[];
}

export const MOCK_EXPERTS: Expert[] = [
  {
    id: 'e1',
    name: 'Dr. Sarah Chen',
    role: 'Immunologist',
    institution: 'Johns Hopkins University',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=100&h=100',
    verified: true,
    stance: 'Disagree',
    notes: 'The claim that turmeric cures COVID-19 is not supported by any clinical trials. While it has anti-inflammatory properties, it is not a antiviral drug.'
  },
  {
    id: 'e2',
    name: 'Marcus Thorne',
    role: 'Pharmacist',
    institution: 'Mayo Clinic',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=100&h=100',
    verified: true,
    stance: 'Disagree',
    notes: 'High doses of turmeric can actually interfere with blood thinners. This advice is dangerous for heart patients.'
  },
  {
    id: 'e3',
    name: 'Dr. Elena Rodriguez',
    role: 'Public Health Researcher',
    institution: 'WHO',
    avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=100&h=100',
    verified: true,
    stance: 'Neutral',
    notes: 'Context matters. Traditional remedies are culturally significant but should never replace evidence-based medical treatment.'
  }
];

export const MOCK_CLAIMS: Claim[] = [
  {
    id: 'c1',
    text: 'Drinking warm water with lemon every morning completely alkalizes your body and prevents all forms of cancer.',
    verdict: 'Misleading',
    trustScore: 32,
    emotionalScore: 85,
    sources: ['https://www.cancer.gov/about-cancer/causes-prevention/risk/diet/antioxidants-fact-sheet', 'https://www.mdanderson.org/publications/focused-on-health/the-alkaline-diet-what-you-need-to-know.h18-1592202.html'],
    experts: [MOCK_EXPERTS[0], MOCK_EXPERTS[2]],
    region: 'North America',
    timestamp: '2h ago',
    tags: ['Cancer', 'Nutrition', 'Viral'],
    severity: 'Medium',
    explanation: 'While lemon water is healthy, the human body tightly regulates its pH levels regardless of diet. There is no evidence it prevents "all forms" of cancer.',
    evidence: [
      'The body maintains a pH of 7.35 to 7.45 through a process called homeostasis.',
      'Dietary changes cannot significantly alter blood pH.',
      'Claim uses buzzwords like "completely" and "all forms" which are red flags for misinformation.'
    ]
  },
  {
    id: 'c2',
    text: 'A new study shows that intermittent fasting can cause permanent heart damage in healthy adults.',
    verdict: 'Needs Context',
    trustScore: 58,
    emotionalScore: 92,
    sources: ['https://newsroom.heart.org/news/8-hour-time-restricted-eating-linked-to-a-91-higher-risk-of-cardiovascular-death', 'https://www.nejm.org/doi/full/10.1056/NEJMoa2113268'],
    experts: [MOCK_EXPERTS[1]],
    region: 'Global',
    timestamp: '5h ago',
    tags: ['Diet', 'Heart Health', 'Study'],
    severity: 'High',
    explanation: 'The "study" cited was a preliminary poster presentation with small sample sizes and lacked peer review. It did not prove causation.',
    evidence: [
      'The study was observational, not clinical.',
      'Lacked control for other lifestyle factors.',
      'Preliminary results were misinterpreted by clickbait headlines.'
    ]
  },
  {
    id: 'c3',
    text: 'Applying lavender oil to the temples can help reduce the frequency of tension headaches.',
    verdict: 'True',
    trustScore: 88,
    emotionalScore: 15,
    sources: ['https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3612440/', 'https://www.nccih.nih.gov/health/lavender'],
    experts: [MOCK_EXPERTS[2]],
    region: 'Global',
    timestamp: '1d ago',
    tags: ['Holistic', 'Headache', 'Wellness'],
    severity: 'Low',
    explanation: 'Clinical studies have shown that inhaling lavender essential oil can effectively manage migraine and tension headaches in some individuals.',
    evidence: [
      'Peer-reviewed studies support moderate efficacy.',
      'Generally safe for topical use if diluted.',
      'Should not be the only treatment for severe conditions.'
    ]
  }
];
