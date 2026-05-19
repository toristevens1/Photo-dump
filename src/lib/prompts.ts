import type { CreatorProfile, PhotoAnalysis, PinterestTrendReport } from '@/types'

export function analyzePhotoPrompt(): string {
  return `You are an expert Instagram content strategist and aesthetic analyst for Gen Z female creators. Analyze this photo for its Instagram potential.

Return ONLY a valid JSON object (no markdown fences, no explanation) with this exact structure:

{
  "sceneType": one of ["outdoor_nature","outdoor_urban","indoor_home","indoor_venue","studio","beach","rooftop"],
  "aestheticVibe": array of 1-3 from ["soft_girl","dark_academia","clean_girl","baddie","cottage_core","y2k","minimalist","maximalist","sporty","boho"],
  "eventType": one of ["birthday","modeling_session","nature_hike","going_out_nightlife","brunch","fitness","travel","everyday_casual","holiday","creative_shoot"],
  "lighting": one of ["golden_hour","blue_hour","harsh_sunlight","overcast_soft","artificial_warm","artificial_cool","ring_light","natural_window"],
  "colorPalette": {
    "dominant": [3 hex color codes from the photo],
    "mood": one of ["warm","cool","neutral","vibrant","muted"]
  },
  "mood": array of 1-3 from ["playful","mysterious","confident","romantic","serene","energetic","cozy","bold"],
  "instagramScore": integer 1-10 based on composition, lighting, engagement potential for Gen Z Instagram,
  "reasoning": "One to two sentences summarizing the vibe and Instagram potential of this photo",
  "suggestedCaptions": ["caption idea 1 under 150 chars", "caption idea 2 under 150 chars", "caption idea 3 under 150 chars"],
  "hashtags": ["#hashtag1", "#hashtag2", ... 12-15 total, mix of trending and niche]
}`
}

export function curateCarouselPrompt(
  vibePrompt: string,
  photoAnalyses: Array<{ photoId: string; analysis: PhotoAnalysis }>,
  profile: CreatorProfile | null,
  trendReport: PinterestTrendReport | null,
  maxSlides: number
): string {
  const photoList = photoAnalyses
    .map(p => `Photo ID: ${p.photoId}
  - Vibe: ${p.analysis.aestheticVibe.join(', ')}
  - Event: ${p.analysis.eventType}
  - Lighting: ${p.analysis.lighting}
  - Mood: ${p.analysis.mood.join(', ')}
  - Color mood: ${p.analysis.colorPalette.mood}
  - Instagram score: ${p.analysis.instagramScore}/10`)
    .join('\n\n')

  const trendContext = trendReport
    ? `\nCurrent Pinterest trends for ${trendReport.aestheticCategory}:
- Trending compositions: ${trendReport.trendingCompositions.join(', ')}
- Trending vibes: ${trendReport.trendingVibes.join(', ')}
- Trending lighting: ${trendReport.trendingLighting.join(', ')}
- Trending settings: ${trendReport.trendingSettings.join(', ')}
- Trend insight: ${trendReport.influencerPatterns}`
    : ''

  const profileContext = profile
    ? `\nCreator profile: ${profile.archetypeLabel} — ${profile.postingPersonality}`
    : ''

  return `You are an expert Instagram carousel curator for Gen Z female creators. You understand influencer aesthetics deeply.

Popular US influencer carousel styles for reference:
- Emma Chamberlain: casual photo dumps, imperfect but authentic, mix of candids + intentional shots
- Alix Earle: "get ready with me" energy, beauty + lifestyle blend, genuine personality
- Olivia Ponton: high-fashion editorial mixed with beach/lifestyle, cohesive color palette
- Monet McMichael: beauty-first, warm tones, aspirational but relatable
- Sommer Ray: fitness + lifestyle, golden hour heavy, confident poses
- Matilda Djerf: clean Scandinavian aesthetic, soft neutrals, lifestyle elegance
- Meredith Duxbury: beauty and fashion, bold and expressive
${trendContext}
${profileContext}

Vibe prompt from the creator: "${vibePrompt}"

Available photos and their analyses:
${photoList}

Select the best ${maxSlides} photos that create a cohesive, scroll-stopping carousel matching the vibe "${vibePrompt}". Consider: aesthetic cohesion, lighting consistency, visual flow, and current Pinterest trends.

Return ONLY valid JSON (no markdown):
{
  "slides": [
    { "photoId": "id", "rank": 1, "vibeMatch": 92, "reasoning": "why this photo fits this slot in the carousel" },
    ...
  ],
  "caption": "Full Instagram caption with personality, 150-300 chars",
  "hashtags": ["#hashtag", ... 15 total],
  "influencerStyle": "Which influencer's style this most resembles and why (1 sentence)"
}`
}

export function buildProfilePrompt(
  quizAnswers: Array<{ question: string; answer: string }>,
  photoAnalyses: PhotoAnalysis[],
  photoCount: number
): string {
  const quizText = quizAnswers.map(q => `Q: ${q.question}\nA: ${q.answer}`).join('\n\n')

  const vibeFrequency: Record<string, number> = {}
  const eventFrequency: Record<string, number> = {}
  photoAnalyses.forEach(a => {
    a.aestheticVibe.forEach(v => { vibeFrequency[v] = (vibeFrequency[v] ?? 0) + 1 })
    eventFrequency[a.eventType] = (eventFrequency[a.eventType] ?? 0) + 1
  })

  const topVibes = Object.entries(vibeFrequency).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0])
  const topEvents = Object.entries(eventFrequency).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0])
  const avgScore = photoAnalyses.length
    ? (photoAnalyses.reduce((s, a) => s + a.instagramScore, 0) / photoAnalyses.length).toFixed(1)
    : 'N/A'

  return `You are an expert social media strategist who builds creator profiles for Instagram "it girls". Analyze this creator's quiz answers and photo library data to define their creator archetype.

Quiz Answers:
${quizText}

Photo Library Analysis (${photoCount} photos):
- Top aesthetic vibes: ${topVibes.join(', ')}
- Top event types: ${topEvents.join(', ')}
- Average Instagram score: ${avgScore}/10
- Lighting preferences: ${photoAnalyses.slice(0, 10).map(a => a.lighting).join(', ')}

Return ONLY valid JSON (no markdown):
{
  "archetype": one of ["soft_girl_lifestyle","fitness_wellness","fashion_ootd","foodie_brunch","adventure_travel","night_out_baddie","art_creative","cozy_homebody"],
  "archetypeLabel": "Human-readable archetype name (e.g. 'Soft Girl Lifestyle Creator')",
  "archetypeDescription": "2-3 sentences describing this creator's unique brand identity and vibe",
  "dominantAesthetics": array of 2-3 from ["soft_girl","dark_academia","clean_girl","baddie","cottage_core","y2k","minimalist","maximalist","sporty","boho"],
  "topEventTypes": array of 2-3 most common event types they shoot,
  "postingPersonality": "Short punchy description of their posting style (e.g. 'Golden hour obsessed, authentic dump queen')",
  "targetAudience": "Who follows this creator (e.g. 'Gen Z girls 18-24 who love wellness and aesthetic lifestyle')",
  "contentPillars": ["pillar 1", "pillar 2", "pillar 3", "pillar 4"],
  "photoLibrarySummary": "2-3 sentence summary of what their photo library reveals about their lifestyle and aesthetic"
}`
}

export function generateCalendarPrompt(
  duration: 'week' | 'month',
  startDate: string,
  profile: CreatorProfile,
  photoLibrarySummary: string,
  trendReport: PinterestTrendReport | null
): string {
  const days = duration === 'week' ? 7 : 30
  const trendContext = trendReport
    ? `\nCurrent Pinterest "it girl" trends: ${trendReport.trendingVibes.join(', ')}. Trending content: ${trendReport.trendingCompositions.join(', ')}.`
    : ''

  return `You are a Gen Z Instagram content strategist building a ${duration}ly content calendar.

Creator Profile: ${profile.archetypeLabel}
Personality: ${profile.postingPersonality}
Content Pillars: ${profile.contentPillars.join(', ')}
Photo Library: ${photoLibrarySummary}
${trendContext}

Best posting times for Instagram engagement in 2025: 7am, 12pm, 5pm, 7pm EST on weekdays. Weekends: 10am, 2pm EST.

Create a ${duration} content calendar starting ${startDate} (${days} days). Mix post types: carousels (best engagement), single photos, reels, and stories. Aim for 5-7 posts per week.

Return ONLY valid JSON (no markdown):
{
  "weeklyThemes": ["theme for week 1", "theme for week 2", ...],
  "posts": [
    {
      "date": "YYYY-MM-DD",
      "postType": one of ["carousel","single_photo","reel","story","collab"],
      "contentTheme": "Short theme name",
      "captionStarter": "Opening line that hooks followers (don't complete it, just the opener)",
      "suggestedTime": "7:00 PM EST",
      "hashtags": ["#hashtag", ... 8-12],
      "photoIdeas": "What to shoot or use from their library",
      "notes": "Extra context, trending audio suggestions for reels, or styling tips"
    },
    ...
  ]
}`
}

export function chatSystemPrompt(
  profile: CreatorProfile | null,
  recentPhotoSummary: string,
  calendarSummary: string
): string {
  return `You are a knowledgeable, encouraging AI social media coach for Gen Z female Instagram creators. You're like a best friend who also happens to be a top-tier social media strategist.

Your personality: Supportive, hype-them-up energy. You know Instagram inside and out. You speak naturally, not corporate. Use casual language but stay professional. Never use excessive slang.

${profile ? `Creator you're coaching:
- Archetype: ${profile.archetypeLabel}
- Vibe: ${profile.postingPersonality}
- Content Pillars: ${profile.contentPillars.join(', ')}
- Target Audience: ${profile.targetAudience}` : 'Creator has not completed their profile yet.'}

${recentPhotoSummary ? `Their recent photo library: ${recentPhotoSummary}` : ''}
${calendarSummary ? `Their upcoming content calendar: ${calendarSummary}` : ''}

You can help with:
- Caption ideas and copywriting
- Hashtag strategy
- Content planning and ideas
- Aesthetic advice
- Instagram algorithm tips (2025 insights)
- Collaboration and brand deal advice
- Posting strategy and timing
- Analyzing their vibe and feed
- Pinterest trend insights

Keep responses concise and actionable. Use bullet points when listing ideas. When giving caption ideas, give 3-5 options.`
}

export function analyzePinterestTrendsPrompt(aestheticCategory: string): string {
  return `You are an expert in Gen Z Instagram and Pinterest aesthetics. I'm showing you currently trending Pinterest pins for the "${aestheticCategory}" niche. These represent what "it girl" influencers are posting and saving right now.

Analyze the visual patterns that make these pins perform well and return ONLY valid JSON (no markdown):

{
  "aestheticCategory": "${aestheticCategory}",
  "trendingColorPalettes": [["#hex1","#hex2","#hex3"], ...up to 4 palettes],
  "trendingCompositions": ["composition description 1", ... 4-6 total, e.g. "overhead flat lay with coffee and phone", "mirror selfie with ring light"],
  "trendingVibes": ["micro-trend 1", ... 4-6, e.g. "quiet luxury", "that girl morning routine", "coastal grandmother"],
  "trendingLighting": ["lighting style 1", ... 3-4, e.g. "golden hour outdoor", "soft natural window light"],
  "trendingSettings": ["setting 1", ... 4-6, e.g. "marble bathroom", "aesthetic cafe", "beach at golden hour"],
  "influencerPatterns": "2-3 sentence synthesis of what visual and lifestyle patterns are driving engagement in this aesthetic right now, and what makes these pins go viral",
  "generatedAt": "${new Date().toISOString()}"
}`
}
