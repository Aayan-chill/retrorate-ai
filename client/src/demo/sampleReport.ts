import { AnalysisResult } from '../types';

/**
 * The fixed report shown in demo mode. It has the same shape as a response from
 * POST /api/analyze, but it is hand-written and describes an imaginary jacket
 * from an imaginary brand. It is never derived from the visitor's photos.
 */
const SAMPLE_REPORT: Omit<AnalysisResult, 'thumbnails'> = {
  authenticity: {
    score: 78,
    confidence: 72,
    verdict: 'LIKELY AUTHENTIC',
    authenticityMarkers: [
      'Even, straight double stitching along the main seams',
      'Chest logo is centred and level with the pocket line',
      'Neck tag font and spacing are consistent across the label',
    ],
    redFlags: ['Care label is partly faded, so the style number cannot be read in full'],
    explanation: [
      'Stitch length is regular, with no loose threads around the logo or pocket corners.',
      'Logo size and placement fit the rest of the garment.',
      'A clear photo of the care label would raise the confidence of this result.',
    ],
  },
  brand: {
    name: 'Example Denim Co. (made-up brand)',
    confidence: 81,
    alternatives: [],
  },
  condition: {
    score: 4,
    description: 'Excellent condition, with light fading at the cuffs and collar',
    tags: ['pre-owned', 'light fading', 'no visible repairs'],
  },
  era: {
    classification: 'Vintage',
    decade: '1990s',
    rationale: 'Dated from the woven neck tag, the boxy cut and the copper-coloured buttons.',
  },
  priceEstimate: {
    retail_price: { inr: 4500, usd: 54 },
    current_market_price: {
      inr: { low: 1800, median: 2600, high: 3800 },
      usd: { low: 22, median: 31, high: 46 },
    },
    confidence: 60,
  },
  rarity: 'uncommon',
  detailedFeatures: {
    material: 'Heavyweight cotton denim',
    color: 'Mid-blue wash',
    pattern: 'Solid',
    size: 'L (from the neck tag)',
    careInstructions: 'Cold wash, line dry',
    countryOfManufacture: 'Not readable in the photos',
  },
  additionalObservations: {
    culturalSignificance:
      'Boxy denim jackets like this one moved from workwear into everyday street style, which is why well-kept examples still interest vintage buyers.',
  },
  warnings: [
    'Sample data: these findings and prices are invented to show the layout of a report.',
    'In the original app this section reminded people that an AI estimate is not an authenticity certificate.',
  ],
  needs_more_images: true,
};

/** Same report every time; only the visitor's own previews are added for display. */
export function getSampleReport(previews: string[]): AnalysisResult {
  return { ...SAMPLE_REPORT, thumbnails: previews };
}

export const SAMPLE_CHAT_REPLY =
  'Demo reply: live AI is turned off, so this message is the same for every question. In the original app, Gemini Flash answered here using the report above as context.';

/** Step timings for the loader. The original analysis took up to a minute or more. */
export const DEMO_STEP_DURATIONS_MS = [700, 1200, 1000, 900, 600];
export const DEMO_TOTAL_MS = DEMO_STEP_DURATIONS_MS.reduce((a, b) => a + b, 0) + 300;
