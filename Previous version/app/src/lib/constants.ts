import type { Question, Script, CommunityItem, Project, ScriptVersion, Chapter } from '@/types';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: 'Home' },
  { id: 'generate', label: 'Generate', icon: 'Sparkles' },
  { id: 'script', label: 'Script', icon: 'FileText' },
  { id: 'edit', label: 'Edit', icon: 'Pencil' },
  { id: 'assets', label: 'Assets', icon: 'Folder' },
  { id: 'community', label: 'Community', icon: 'Users' },
] as const;

export const QUICK_MODES = [
  {
    id: 'guided',
    title: 'Guided Script',
    description: 'Start with an idea and build a script through guided questions',
    icon: 'Sparkles',
  },
  {
    id: 'script-first',
    title: 'Script-first',
    description: 'Write or edit a script directly before generating the video',
    icon: 'FileEdit',
  },
  {
    id: 'direct',
    title: 'Direct Generation',
    description: 'Generate directly from text, frames, or existing assets',
    icon: 'Zap',
  },
  {
    id: 'split',
    title: 'Split View Assets',
    description: 'Create while browsing and inserting assets side by side',
    icon: 'Layout',
  },
];

export const TRENDING_ITEMS = [
  { id: '1', title: 'Misty Pines Morning', creator: '@visual_storyteller', category: 'Recent' },
  { id: '2', title: 'Cyberpunk Studio', creator: '@neon_flow', category: 'Popular' },
  { id: '3', title: 'Liquid Dreams', creator: '@abstract_ai', category: 'Dreamy' },
  { id: '4', title: 'Golden Canopy', creator: '@nature_lens', category: 'Lifestyle' },
  { id: '5', title: 'Neon Rain', creator: '@city_vibes', category: 'Recent' },
  { id: '6', title: 'Ocean Whisper', creator: '@sea_dreams', category: 'Popular' },
  { id: '7', title: 'Forest Bath', creator: '@green_lens', category: 'Dreamy' },
  { id: '8', title: 'Urban Dawn', creator: '@metro_ai', category: 'Lifestyle' },
];

export const GUIDED_QUESTIONS: Question[] = [
  {
    id: 'q1',
    category: 'focus',
    question: 'What do you most want the audience to remember?',
    subtitle: 'Clarify the one takeaway the audience should remember after the video ends.',
    options: [
      { id: '1', text: "The main subject's feeling" },
      { id: '2', text: 'The space and atmosphere' },
      { id: '3', text: 'The emotional tone around them' },
      { id: '4', text: 'One striking visual moment' },
      { id: '5', text: "I'm not sure yet" },
    ],
    allowCustom: true,
  },
  {
    id: 'q2',
    category: 'story',
    question: 'Which kind of flow fits this video best?',
    subtitle: 'Set the narrative flow so the script can shape pacing and progression with more intent.',
    options: [
      { id: '1', text: 'A gradual emotional shift' },
      { id: '2', text: 'A series of fragments' },
      { id: '3', text: 'A symbolic visual loop' },
      { id: '4', text: 'A clear short story' },
      { id: '5', text: "I'm not sure yet" },
    ],
    allowCustom: true,
  },
  {
    id: 'q3',
    category: 'visuals',
    question: 'Which asset should lead the video?',
    subtitle: 'Choose the asset that should anchor the opening and guide the visual direction first.',
    options: [
      { id: '1', text: 'Image 1 - Scene Reference' },
      { id: '2', text: 'Image 2 - Style Reference' },
      { id: '3', text: 'Image 3 - Mood Reference' },
      { id: '4', text: 'Generate New' },
    ],
    allowCustom: true,
  },
  {
    id: 'q4',
    category: 'visuals',
    question: 'How should the video move?',
    subtitle: 'Choose how motion and camera energy should carry the viewer through the scene.',
    options: [
      { id: '1', text: 'Slow and lingering' },
      { id: '2', text: 'Steady and moving forward' },
      { id: '3', text: 'Fragmented and jumpy' },
      { id: '4', text: 'Soft at first, stronger later' },
    ],
    allowCustom: true,
  },
  {
    id: 'q5',
    category: 'expression',
    question: 'How should the emotion be expressed?',
    subtitle: 'Decide how emotion should come through in visuals, captions, or sound treatment.',
    options: [
      { id: '1', text: 'Visuals only' },
      { id: '2', text: 'Minimal captions' },
      { id: '3', text: 'A short inner thought' },
      { id: '4', text: 'Let music carry the feeling' },
      { id: '5', text: "Leave space, don't explain too much" },
    ],
    allowCustom: true,
  },
];

export const MOCK_SCRIPT: Script = {
  id: 'script-1',
  title: 'Dream Walk Video',
  status: 'draft',
  duration: '15s',
  version: 'v1',
  narrativeArc: 'A dreamlike walk unfolds through a quiet interior space, where the edges of reality soften and each moment feels half-remembered.',
  emotionalGoal: 'The audience should feel calm, distant, and slightly suspended \u2014 as if they are witnessing a memory rather than a present moment.',
  visualDirection: 'Soft light, muted tones, high-key exposure, and subtle atmospheric texture. The world should feel gentle, still, and slightly unreal.',
  rhythm: 'Slow entry, steady pace, brief pauses on detail, and a quiet emotional release at the end.',
  assetLogic: 'Image 1 \u2192 Main Subject\nImage 2 \u2192 Scene Reference\nImage 3 \u2192 Mood Reference',
  shots: [
    {
      id: 'shot-1',
      timeRange: '0-2s',
      preview: '',
      visual: 'A lone figure steps into a softly lit corridor, framed by a large window and surrounded by quiet space.',
      purpose: 'SET THE MOOD',
      camera: 'Slow push-in',
      asset: 'IMAGE2',
      copy: '"It feels like I\'m walking into something I almost remember."',
    },
    {
      id: 'shot-2',
      timeRange: '2-4.5s',
      preview: '',
      visual: 'Light drifts across the floor and walls, revealing a still room that feels untouched and suspended in time.',
      purpose: 'ESTABLISH THE SPACE',
      camera: 'Gentle pan',
      asset: 'IMAGE3',
      copy: '"The room is quiet enough to let the light speak first."',
    },
    {
      id: 'shot-3',
      timeRange: '4.5-7.5s',
      preview: '',
      visual: 'Close-up of a cup on the table as steam rises slowly, with small details holding the frame in silence.',
      purpose: 'BUILD ATMOSPHERE',
      camera: 'Macro / detail shot',
      asset: 'IMAGE1',
      copy: '"Everything becomes softer when I stop moving."',
    },
    {
      id: 'shot-4',
      timeRange: '7.5-10.5s',
      preview: '',
      visual: 'The subject pauses near the window, half-facing the light, as if caught between attention and memory.',
      purpose: 'SHIFT EMOTION',
      camera: 'Subjective close-up',
      asset: 'IMAGE1',
      copy: '"For a moment, it feels like time forgets to move."',
    },
    {
      id: 'shot-5',
      timeRange: '10.5-13s',
      preview: '',
      visual: 'The cup remains still while the light slowly shifts across the surface, turning the frame into a quiet pause.',
      purpose: 'DEEPEN FOCUS',
      camera: 'Static slow shot',
      asset: 'IMAGE3',
      copy: '"I want this feeling to stay a little longer."',
    },
    {
      id: 'shot-6',
      timeRange: '13-15s',
      preview: '',
      visual: 'A final close-up lingers before the frame gently pulls away, leaving the space calm and unresolved.',
      purpose: 'CLOSE THE SCENE',
      camera: 'Gentle pull-back',
      asset: 'IMAGE2',
      copy: '"Maybe I\'ll find my way back here again."',
    },
  ],
};

export const MOCK_COMMUNITY_ITEMS: CommunityItem[] = [
  { id: '1', title: 'Awakening', creator: 'Wukong AI', creatorAvatar: '', likes: 58439, duration: '06:09', description: 'AIGC sci-fi short with a bright industrial future tone.', category: 'Narrative' },
  { id: '2', title: 'Heart Tracks', creator: 'Thirteen Lives', creatorAvatar: '', likes: 1889, duration: '03:18', description: 'An inner-dialogue visual poem with soft dramatic framing.', category: 'Product' },
  { id: '3', title: 'Eight Hours Late', creator: 'Daydreamer', creatorAvatar: '', likes: 4210, duration: '04:55', description: 'Quiet walk anxiety and through a still glass town.', category: 'Lifestyle' },
  { id: '4', title: 'Neon Genesis', creator: 'CyberLabs', creatorAvatar: '', likes: 12345, duration: '02:30', description: 'A neon-soaked journey through a digital afterlife.', category: 'Experimental' },
  { id: '5', title: 'Morning Tide', creator: 'SeaFilm', creatorAvatar: '', likes: 8901, duration: '05:12', description: 'The rhythm of waves meets the rhythm of memory.', category: 'Narrative' },
  { id: '6', title: 'Concrete Garden', creator: 'UrbanLens', creatorAvatar: '', likes: 3456, duration: '03:45', description: 'Finding nature in the cracks of a metropolis.', category: 'Environment' },
];

export const MOCK_PROJECTS: Project[] = [
  { id: 'p1', name: 'DreamCore Adventure', assetCount: 24 },
  { id: 'p2', name: 'STARWARS Universe', assetCount: 18 },
  { id: 'p3', name: 'MEME vs superman', assetCount: 12 },
];

export const MOCK_SCRIPT_VERSIONS: ScriptVersion[] = [
  { id: 'v1', name: 'Dream Walk Video v1', updatedAt: 'Updated 2m ago', type: 'draft' },
  { id: 'v2.3', name: 'v2.3 Draft', updatedAt: 'Updated 4h ago', type: 'draft' },
  { id: 'v2.2', name: 'v2.2 Autosave', updatedAt: 'Yesterday, 14:30', type: 'autosave' },
  { id: 'v2.1', name: 'v2.1 Archive', updatedAt: 'Oct 12, 2023', type: 'archive' },
];

export const MOCK_CHAPTERS: Chapter[] = [
  {
    id: 'ch1',
    title: 'Chapter 1',
    duration: '30secs',
    boardCount: 3,
    description: 'He fell into the digital world. And then...',
    boards: [
      { id: 'b1', title: 'Wandering in city', number: '1.1', duration: '15S', status: 'DRAFT', previewStatus: 'MAIN PREVIEW', preview: '', description: 'A lone figure moves through a dim corridor as light and dust slowly shape the atmosphere into something half remembered.' },
      { id: 'b2', title: 'Discover Entry Door', number: '1.2', duration: '5S', status: 'IN PROGRESS', previewStatus: 'SECONDARY PREVIEW', preview: '', description: 'The whispers of history resonate in the air, intertwining with the shadows cast by flickering candlelight, revealing stories long forgotten.' },
      { id: 'b3', title: 'Dive into digital world', number: '1.3', duration: '10S', status: 'COMPLETE', previewStatus: 'FINAL PREVIEW', preview: '', description: 'In a surreal landscape where reality blurs, fleeting images dance before the eyes, evoking emotions that linger like a haunting melody.' },
    ],
  },
  {
    id: 'ch2',
    title: 'Chapter 2',
    duration: '50secs',
    boardCount: 8,
    description: 'Looking for exit...',
    boards: [
      { id: 'b4', title: 'Wandering in city', number: '2.1', duration: '15S', status: 'DRAFT', previewStatus: 'MAIN PREVIEW', preview: '', description: 'A lone figure moves through a dim corridor as light and dust slowly shape the atmosphere into something half remembered.' },
      { id: 'b5', title: 'Discover Entry Door', number: '2.2', duration: '20S', status: 'IN PROGRESS', previewStatus: 'SECONDARY PREVIEW', preview: '', description: 'The whispers of history resonate in the air, intertwining with the shadows cast by flickering candlelight.' },
      { id: 'b6', title: 'Dive into digital world', number: '2.3', duration: '5S', status: 'COMPLETE', previewStatus: 'FINAL PREVIEW', preview: '', description: 'In a surreal landscape where reality blurs, fleeting images dance before the eyes.' },
    ],
  },
  {
    id: 'ch3',
    title: 'Chapter 3',
    duration: '12secs',
    boardCount: 2,
    description: 'Find an exit, but fall into Level 999, never escape from the world.',
    boards: [
      { id: 'b7', title: 'Wandering in city', number: '3.1', duration: '5S', status: 'DRAFT', previewStatus: 'MAIN PREVIEW', preview: '', description: 'A lone figure moves through a dim corridor as light and dust slowly shape the atmosphere.' },
      { id: 'b8', title: 'Discover Entry Door', number: '3.2', duration: '5S', status: 'IN PROGRESS', previewStatus: 'SECONDARY PREVIEW', preview: '', description: 'The whispers of history resonate in the air.' },
    ],
  },
];

export const CATEGORY_TABS = ['All', 'Narrative', 'Product', 'Lifestyle', 'Environment', 'Abstract', 'Experimental'];
export const TRENDING_TABS = ['Recent', 'Popular', 'Dreamy', 'Lifestyle', 'Experimental'];
