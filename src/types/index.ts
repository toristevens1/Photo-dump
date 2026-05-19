// ─── Photo & Analysis ───────────────────────────────────────────────────────

export type SceneType =
  | 'outdoor_nature' | 'outdoor_urban' | 'indoor_home'
  | 'indoor_venue' | 'studio' | 'beach' | 'rooftop'

export type AestheticVibe =
  | 'soft_girl' | 'dark_academia' | 'clean_girl' | 'baddie'
  | 'cottage_core' | 'y2k' | 'minimalist' | 'maximalist' | 'sporty' | 'boho'

export type EventType =
  | 'birthday' | 'modeling_session' | 'nature_hike' | 'going_out_nightlife'
  | 'brunch' | 'fitness' | 'travel' | 'everyday_casual' | 'holiday' | 'creative_shoot'

export type LightingType =
  | 'golden_hour' | 'blue_hour' | 'harsh_sunlight' | 'overcast_soft'
  | 'artificial_warm' | 'artificial_cool' | 'ring_light' | 'natural_window'

export type MoodLabel =
  | 'playful' | 'mysterious' | 'confident' | 'romantic'
  | 'serene' | 'energetic' | 'cozy' | 'bold'

export interface ColorPalette {
  dominant: string[]
  mood: 'warm' | 'cool' | 'neutral' | 'vibrant' | 'muted'
}

export interface PhotoAnalysis {
  sceneType: SceneType
  aestheticVibe: AestheticVibe[]
  eventType: EventType
  lighting: LightingType
  colorPalette: ColorPalette
  mood: MoodLabel[]
  instagramScore: number
  reasoning: string
  suggestedCaptions: string[]
  hashtags: string[]
}

export interface UploadedPhoto {
  id: string
  fileName: string
  fileSize: number
  mimeType: string
  thumbnailDataUrl: string
  supabaseStoragePath: string
  uploadedAt: string
  analysis: PhotoAnalysis | null
  analysisStatus: 'pending' | 'analyzing' | 'done' | 'error'
}

// ─── Carousel ────────────────────────────────────────────────────────────────

export interface CarouselSlide {
  photoId: string
  rank: number
  vibeMatch: number
  reasoning: string
}

export interface CarouselResult {
  id: string
  vibePrompt: string
  slides: CarouselSlide[]
  caption: string
  hashtags: string[]
  influencerStyle: string
  generatedAt: string
}

// ─── Reels ───────────────────────────────────────────────────────────────────

export type ReelStyle = 'highlight_reel' | 'slow_vibe' | 'story_arc'

export interface ReelVariation {
  id: string
  style: ReelStyle
  styleLabel: string
  styleDescription: string
  downloadUrl: string
  pacingNote: string
}

// ─── Content Calendar ────────────────────────────────────────────────────────

export type PostType = 'carousel' | 'single_photo' | 'reel' | 'story' | 'collab'

export interface CalendarPost {
  date: string
  postType: PostType
  contentTheme: string
  captionStarter: string
  suggestedTime: string
  hashtags: string[]
  photoIdeas: string
  notes: string
}

export interface ContentCalendar {
  id: string
  duration: 'week' | 'month'
  startDate: string
  posts: CalendarPost[]
  weeklyThemes: string[]
  generatedAt: string
}

// ─── Creator Profile ─────────────────────────────────────────────────────────

export type CreatorArchetype =
  | 'soft_girl_lifestyle' | 'fitness_wellness' | 'fashion_ootd'
  | 'foodie_brunch' | 'adventure_travel' | 'night_out_baddie'
  | 'art_creative' | 'cozy_homebody'

export interface QuizAnswer {
  questionId: string
  question: string
  answer: string
}

export interface CreatorProfile {
  archetype: CreatorArchetype
  archetypeLabel: string
  archetypeDescription: string
  dominantAesthetics: AestheticVibe[]
  topEventTypes: EventType[]
  postingPersonality: string
  targetAudience: string
  contentPillars: string[]
  photoLibrarySummary: string
}

// ─── Pinterest Trends ────────────────────────────────────────────────────────

export interface PinterestTrendReport {
  aestheticCategory: string
  trendingColorPalettes: string[][]
  trendingCompositions: string[]
  trendingVibes: string[]
  trendingLighting: string[]
  trendingSettings: string[]
  influencerPatterns: string
  generatedAt: string
}

// ─── Chat ────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  isStreaming?: boolean
}

export interface ChatContext {
  creatorProfile: CreatorProfile | null
  recentPhotoSummary: string
  calendarSummary: string
}

// ─── Auth / Settings ─────────────────────────────────────────────────────────

export interface UserSettings {
  anthropicApiKey: string
  pinterestApiKey: string
  onboardingComplete: boolean
}
