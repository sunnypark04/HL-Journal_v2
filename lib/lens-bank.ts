/**
 * Gratitude Lens — 근거 기반 렌즈 문장 은행 (TypeScript 변환)
 *
 * 원본: gratitude-lens/api/_lib/lens-bank.js (읽기 전용 참조)
 *
 * - 렌즈 문장(lens statement)은 LLM이 생성하지 않는다.
 *   LLM은 lensId를 순위대로 고르기만 하고, 서버가 이 은행에서 문장을 선택한다.
 * - 변형 문장의 {person}, {place} 슬롯은 일기에 실제로 적힌 이름으로만 채운다.
 * - 몽글이 일기 쓴 사람에게 하는 말이라 "you"로 쓴다. 단정하지 않고 "seem to"로 말한다.
 */

// ─── Source Citations ─────────────────────────────────────────────────────────

export interface LensSource {
  citation: string;
  url: string;
}

export const SOURCES: Record<string, LensSource> = {
  kssas: {
    citation: "Park & Lee (2018). Validation of the Korean version of the Situational Self-Awareness Scale (K-SSAS) [in Korean]",
    url: "https://doi.org/10.16983/kjsp.2018.15.2.177",
  },
  sris: {
    citation: "Grant, Franklin & Langford (2002). The Self-Reflection and Insight Scale. Social Behavior and Personality",
    url: "https://doi.org/10.2224/sbp.2002.30.8.821",
  },
  selfDistancing: {
    citation: "Kross, Ayduk & Mischel (2005). When asking \"why\" does not hurt. Psychological Science",
    url: "https://doi.org/10.1111/j.1467-9280.2005.01600.x",
  },
  findRemindBind: {
    citation: "Algoe (2012). Find, remind, and bind: The functions of gratitude in everyday relationships. Social and Personality Psychology Compass",
    url: "https://doi.org/10.1111/j.1751-9004.2012.00439.x",
  },
  benefitAppraisal: {
    citation: "Wood, Maltby, Stewart, Linley & Joseph (2008). A social-cognitive model of trait and state levels of gratitude. Emotion",
    url: "https://doi.org/10.1037/1528-3542.8.2.281",
  },
  sdt: {
    citation: "Ryan & Deci (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist",
    url: "https://doi.org/10.1037/0003-066X.55.1.68",
  },
  savoring: {
    citation: "Bryant & Veroff (2007). Savoring: A new model of positive experience. Lawrence Erlbaum",
    url: "",
  },
  flow: {
    citation: "Csikszentmihalyi (1990). Flow: The psychology of optimal experience. Harper & Row",
    url: "",
  },
  restoration: {
    citation: "Kaplan (1995). The restorative benefits of nature: Toward an integrative framework. Journal of Environmental Psychology",
    url: "https://doi.org/10.1016/0272-4944(95)90001-2",
  },
  values: {
    citation: "Schwartz (1992). Universals in the content and structure of values. Advances in Experimental Social Psychology",
    url: "https://doi.org/10.1016/S0065-2601(08)60281-6",
  },
  selfCompassion: {
    citation: "Neff (2003). Self-compassion: An alternative conceptualization of a healthy attitude toward oneself. Self and Identity",
    url: "https://doi.org/10.1080/15298860309032",
  },
};

// ─── Framework Definitions ────────────────────────────────────────────────────

export interface LensFramework {
  label: string;
  source: string;
}

export const FRAMEWORKS: Record<string, LensFramework> = {
  "kssas.private":           { label: "Private self-awareness (K-SSAS)",                    source: "kssas" },
  "kssas.public":            { label: "Public self-awareness (K-SSAS)",                    source: "kssas" },
  "kssas.environmental":     { label: "Awareness of surroundings (K-SSAS)",                     source: "kssas" },
  "sris.reflection":         { label: "Concrete reflection (SRIS)",                           source: "sris" },
  "sris.insight":            { label: "From reflection to insight (SRIS)",                        source: "sris" },
  "self-distancing.observer":{ label: "Taking a step back (self-distancing)",                         source: "selfDistancing" },
  "gratitude.find-remind-bind": { label: "Gratitude in relationships (find, remind, and bind)",      source: "findRemindBind" },
  "gratitude.benefit-appraisal":{ label: "Appraising a benefit (intention, effort, value)",          source: "benefitAppraisal" },
  "sdt.needs":               { label: "Basic needs in self-determination theory (autonomy, competence, relatedness)",      source: "sdt" },
  savoring:                  { label: "Savoring",                          source: "savoring" },
  flow:                      { label: "Flow",                                 source: "flow" },
  restoration:               { label: "Attention restoration theory",                              source: "restoration" },
  "values.benevolence":      { label: "Benevolence in the theory of basic values",                   source: "values" },
  "self-compassion":         { label: "Self-compassion",                                    source: "selfCompassion" },
};

// ─── Angles ───────────────────────────────────────────────────────────────────

export interface LensAngle {
  label: string;
  guide: string;
  example: string;
  basis: string;
  frameworkIds: string[];
}

export const ANGLES: Record<string, LensAngle> = {
  contrast_facets: {
    label: "Comparing two reasons",
    guide: "When one scene clearly holds two different kinds of reasons (for example, the place and the progress made there), ask which of the two the writer was more grateful for.",
    example: "Which felt better, the quiet of the study room or solving the assignment one step at a time?",
    basis: "This is a reflection step that goes past \"it was nice\" and sorts out what exactly felt good.",
    frameworkIds: ["sris.reflection"],
  },
  person_lens: {
    label: "Looking at time with that person",
    guide: "Ask what was good about the time with someone who appears in the diary, or what that person means to the writer.",
    example: "What was it about that hour with your classmate that lifted your mood?",
    basis: "Gratitude helps us notice who is good for us and brings that relationship back to mind. This looks at what was good about the time together.",
    frameworkIds: ["gratitude.find-remind-bind", "sdt.needs"],
  },
  place_lens: {
    label: "Looking at the place",
    guide: "Ask what made a place in the diary feel good (its mood, familiarity, novelty, nature, or focus).",
    example: "What did you like about that window seat at the neighborhood café?",
    basis: "This is the view of awareness of surroundings: noticing how the environment affected how you felt.",
    frameworkIds: ["kssas.environmental", "restoration"],
  },
  inner_state: {
    label: "Noticing how I felt",
    guide: "Ask the writer to notice a feeling or body sensation from that moment (relief, excitement, pride, ease, and so on).",
    example: "When you finished preparing the talk, what feeling stayed with you the most?",
    basis: "This is the view of private self-awareness: noticing your own feelings and reactions as they were.",
    frameworkIds: ["kssas.private"],
  },
  enabling_condition: {
    label: "Finding what made it possible",
    guide: "Ask about someone's intention, effort, or help, or the condition that made the good moment possible.",
    example: "When your mom gave you a ride, what were you most thankful for?",
    basis: "Gratitude depends on how we see the other person's intention, their effort, and how much it helped. This looks at which of those reached you.",
    frameworkIds: ["gratitude.benefit-appraisal"],
  },
  my_part: {
    label: "Looking at myself in the scene",
    guide: "Ask the writer to notice a choice, action, or attitude of their own in the scene. Do not guess how other people saw them.",
    example: "What did you need when you decided to stop by the park on your way home?",
    basis: "This is a view that notices the choices and attitude you showed in the scene.",
    frameworkIds: ["kssas.public", "sdt.needs"],
  },
  future_seed: {
    label: "What I want to keep for next time",
    guide: "Ask which part the writer would want to be there again if they made another moment like this.",
    example: "If you had another evening like this one, what would you want to be there again?",
    basis: "This is an insight step that turns a good experience into something you can recognize next time.",
    frameworkIds: ["sris.insight", "savoring"],
  },
  step_back: {
    label: "Taking a step back",
    guide: "For a diary that includes something hard, step back and ask about the small thing that helped the writer get through the day. Do not dig into the hard part again.",
    example: "In the middle of that hectic day, what gave you even a moment to breathe?",
    basis: "Instead of sinking back into the hard scene, this steps back to see what helped.",
    frameworkIds: ["self-distancing.observer"],
  },
};

export const ANGLE_IDS = Object.keys(ANGLES) as (keyof typeof ANGLES)[];

// ─── Lens Definitions ─────────────────────────────────────────────────────────

export type LensFamily =
  | "relationship"
  | "care"
  | "environment"
  | "activity"
  | "emotion"
  | "self"
  | "value";

export interface Lens {
  family: LensFamily;
  label: string;
  description: string;
  frameworkIds: string[];
  basis: string;
  /** Template strings — {person}, {place} slots filled from diary text */
  variants: string[];
}

export const LENSES: Record<string, Lens> = {
  // ── 관계 ──────────────────────────────────────────────────────────────────
  "relationship.open_conversation": {
    family: "relationship",
    label: "Easy conversation",
    description: "Talking and sharing thoughts without feeling any pressure",
    frameworkIds: ["gratitude.find-remind-bind", "sdt.needs"],
    basis: "Gratitude helps us notice the relationships that are good for us. This lens looks at which conversations give you energy.",
    variants: [
      "Having time to talk freely seems to matter to you.",
      "Like that talk with {person}, you seem to get energy from conversations where you can just say what you think.",
      "Having someone you can talk to without choosing your words seems to put you at ease.",
    ],
  },
  "relationship.being_understood": {
    family: "relationship",
    label: "Feeling understood",
    description: "Feeling that your heart and thoughts were taken in as they are, or sharing the same worries",
    frameworkIds: ["gratitude.find-remind-bind", "sdt.needs"],
    basis: "Feeling connected in a relationship is one of our basic psychological needs.",
    variants: [
      "You seem to relax when someone gets how you feel without a long explanation.",
      "Like when {person} listened to you just as you were, feeling understood seems to give you a lot of strength.",
      "Having someone close who shares the same worries seems to matter to you.",
    ],
  },
  "relationship.mutual_attention": {
    family: "relationship",
    label: "Paying attention to each other",
    description: "Moments of listening to each other and giving attention back and forth",
    frameworkIds: ["gratitude.find-remind-bind"],
    basis: "Gratitude helps us recognize people who respond to us, and brings us closer to them.",
    variants: [
      "You seem to feel closer to someone when you really listen to each other.",
      "Like that time with {person}, giving and getting attention seems to fill you up.",
      "You seem to feel valued when someone responds to what you say.",
    ],
  },
  "relationship.shared_presence": {
    family: "relationship",
    label: "Time together",
    description: "The simple fact of being together, more than any special activity",
    frameworkIds: ["sdt.needs", "gratitude.find-remind-bind"],
    basis: "Feeling connected in a relationship is one of our basic psychological needs.",
    variants: [
      "Even without doing anything special, being with someone you like seems to stay with you warmly.",
      "Like the time you spent with {person}, just being in the same place seems to be enough for you.",
      "Sharing time with someone in the middle of a busy day seems precious to you.",
    ],
  },
  "relationship.authenticity": {
    family: "relationship",
    label: "Being myself",
    description: "Showing yourself comfortably in a relationship, without putting on an act",
    frameworkIds: ["kssas.public", "sdt.needs"],
    basis: "This is a view that notices the self you show in your relationships.",
    variants: [
      "You seem to be most at ease in relationships where you don't have to put on an act.",
      "Like when you're with {person}, having someone you can be yourself around seems precious to you.",
      "You seem to feel lighter when you can stay yourself in front of other people.",
    ],
  },
  "relationship.shared_energy": {
    family: "relationship",
    label: "Shared laughter and energy",
    description: "The energy that comes from laughing, getting excited, and playing together",
    frameworkIds: ["gratitude.find-remind-bind", "savoring"],
    basis: "Sharing good feelings lets us enjoy a moment more deeply and brings us closer.",
    variants: [
      "Laughing hard together, even over nothing, seems to bring you to life.",
      "Like laughing with {person}, getting excited together seems to brighten you up.",
      "The day seems to weigh less when you share some fun with someone.",
    ],
  },
  "relationship.shared_discovery": {
    family: "relationship",
    label: "Trying new things together",
    description: "Exploring a new place or trying something new with someone you like",
    frameworkIds: ["gratitude.find-remind-bind", "savoring"],
    basis: "New experiences we share become good memories that bring the relationship back to mind.",
    variants: [
      "You seem to get more excited when you try a new place or a new thing with someone you like.",
      "Like looking around {place} with {person}, discovering something together seems special to you.",
      "Doing something for the first time together seems to bring you closer to people.",
    ],
  },
  "relationship.reconnection": {
    family: "relationship",
    label: "Reconnecting",
    description: "Getting back in touch or meeting again and seeing that the relationship is still there",
    frameworkIds: ["gratitude.find-remind-bind"],
    basis: "Gratitude brings valued relationships back to mind and ties them together again.",
    variants: [
      "You seem to feel how precious a relationship is when you get back in touch after a while.",
      "Like spending time with {person} again, seeing that you are still connected seems to mean a lot to you.",
      "Having people you're still comfortable with, even if you rarely meet, seems to make you feel supported.",
    ],
  },

  // ── 돌봄과 도움 ───────────────────────────────────────────────────────────
  "relationship.being_remembered": {
    family: "care",
    label: "Being thought of",
    description: "Someone thinking of you and looking out for you, and the care behind a gift, a message, or a check-in",
    frameworkIds: ["gratitude.benefit-appraisal"],
    basis: "Research suggests gratitude grows more from sensing genuine care than from the gift itself.",
    variants: [
      "The fact that someone thought of you and looked out for you seems to touch you deeply.",
      "Like {person} thinking of you, the care behind something seems to stay with you longer than the thing itself.",
      "You seem to feel that you matter when someone waits for you or is happy to see you.",
    ],
  },
  "relationship.time_given": {
    family: "care",
    label: "Someone making time for me",
    description: "Someone putting time and effort into you even when they were busy",
    frameworkIds: ["gratitude.benefit-appraisal"],
    basis: "Gratitude depends on how we see the effort another person made for us.",
    variants: [
      "It seems to feel special when someone makes time for you on a busy day.",
      "Like {person} gladly making time, you seem to treasure the time and effort people spend on you.",
      "A relationship seems to grow stronger for you when someone shares their time with you.",
    ],
  },
  "value.belonging": {
    family: "relationship",
    label: "Belonging",
    description: "Feeling that you are naturally part of a relationship, a group, or a team",
    frameworkIds: ["sdt.needs"],
    basis: "Feeling that we belong somewhere connects to our basic need for relationships.",
    variants: [
      "You seem to feel steady when you are naturally part of a group or a relationship.",
      "Knowing you have a place among the people around you seems to matter to you.",
      "Like feeling you're on the same side as {person}, the sense of being in it together seems to give you strength.",
    ],
  },
  "value.receiving_care": {
    family: "care",
    label: "Being cared for",
    description: "Feeling respected because of a small favor, consideration, or kindness",
    frameworkIds: ["gratitude.benefit-appraisal"],
    basis: "Gratitude depends on how we see the other person's intention, their effort, and how much it helped.",
    variants: [
      "You seem to feel respected when someone does something small and considerate for you.",
      "Like what {person} did for you, a quiet kindness seems to stay with you for a long time.",
      "You seem to feel at ease when someone notices your situation before you say anything.",
    ],
  },
  "value.practical_help": {
    family: "care",
    label: "Help that lightens the day",
    description: "Something you had to do became easier because of someone's concrete help",
    frameworkIds: ["gratitude.benefit-appraisal"],
    basis: "Gratitude is also linked to how much the help we received really helped.",
    variants: [
      "You seem to feel very grateful when concrete help makes your work easier.",
      "Like the help from {person}, a hand that really lightens your load seems to give you a lot of strength.",
      "Moments when you see that you don't have to do it alone seem to make you feel supported.",
    ],
  },
  "value.care": {
    family: "care",
    label: "Showing care",
    description: "Looking after someone and showing your feelings through actions",
    frameworkIds: ["values.benevolence"],
    basis: "Looking after the people close to us is one of the basic values people hold.",
    variants: [
      "You seem to feel warm yourself when you look after someone and show that you care.",
      "Like looking after {person}, giving something from the heart to people you love seems meaningful to you.",
      "You seem to find as much joy in giving as in receiving.",
    ],
  },
  "value.contribution": {
    family: "care",
    label: "Being helpful to someone",
    description: "Being a help or a support to another person",
    frameworkIds: ["values.benevolence", "sdt.needs"],
    basis: "Helping other people connects to the value of caring and to the sense that \"I can do this.\"",
    variants: [
      "You seem to feel proud when you know you helped someone.",
      "Like being there for {person}, sharing what you can do seems rewarding to you.",
      "Making someone else's day a little better seems meaningful to you.",
    ],
  },

  // ── 공간과 환경 ───────────────────────────────────────────────────────────
  "environment.atmosphere": {
    family: "environment",
    label: "The mood of a place",
    description: "The overall mood of a place: light, sound, color, music",
    frameworkIds: ["kssas.environmental"],
    basis: "This is the view of awareness of surroundings: noticing how the environment affected how you felt.",
    variants: [
      "The mood of a place, its light, sounds, and colors, seems to affect how you feel a lot.",
      "Being somewhere with a nice mood, like {place}, seems to help you slow down.",
      "You seem to remember a day more fondly when you like the mood of where you were.",
    ],
  },
  "environment.familiarity": {
    family: "environment",
    label: "A familiar place",
    description: "The comfort of a familiar, predictable place such as home, your neighborhood, or a regular shop",
    frameworkIds: ["kssas.environmental"],
    basis: "This is the view of awareness of surroundings: noticing how the environment affected how you felt.",
    variants: [
      "You seem to unwind most easily in a familiar, comfortable place.",
      "It seems easier for you to let go of tension somewhere you know well, like {place}.",
      "Familiar surroundings you can predict seem to make you feel secure.",
    ],
  },
  "environment.focus": {
    family: "environment",
    label: "A place that helps me focus",
    description: "A place where it is easy to concentrate or put your mind to one thing, such as a library or a study room",
    frameworkIds: ["kssas.environmental", "flow"],
    basis: "Noticing which surroundings help you focus is another way to know yourself.",
    variants: [
      "You seem to do better when you have a place where you can put your mind to one thing.",
      "Being somewhere that helps you focus, like {place}, seems to let you face hard work calmly.",
      "Your thoughts seem to get clearer when things around you are in order.",
    ],
  },
  "environment.discovery": {
    family: "environment",
    label: "A new place",
    description: "The fun of looking around an unfamiliar area or a place you have never been",
    frameworkIds: ["restoration", "kssas.environmental"],
    basis: "Research suggests that new and interesting places take us out of routine and help restore attention.",
    variants: [
      "Finding something new while looking around an unfamiliar place seems to refresh you.",
      "You seem to get excited when you walk around somewhere with a lot to see, like {place}.",
      "Getting out of your routine and seeing something new seems to give you energy.",
    ],
  },
  "environment.nature": {
    family: "environment",
    label: "Changes in nature",
    description: "What nature gives the senses: sunlight, wind, weather, seasons, sky, trees",
    frameworkIds: ["restoration", "kssas.environmental"],
    basis: "Time in nature is known to help restore tired attention.",
    variants: [
      "You seem to feel lighter when you notice sunlight, wind, or a change in the weather.",
      "Like getting some fresh air at {place}, your mind seems to rest when you are close to nature.",
      "Small moments of noticing the season and the weather seem to give you some space.",
    ],
  },
  "environment.eased_routine": {
    family: "environment",
    label: "An easier routine",
    description: "Spending less time or effort on getting around or on your usual routine",
    frameworkIds: ["kssas.environmental"],
    basis: "This is a view that notices how a small change in daily conditions affected how you felt.",
    variants: [
      "When your commute or routine gets even a little easier, the whole day seems lighter.",
      "You seem to be very grateful when something repetitive takes less effort.",
      "When a small daily hassle goes away, you seem to have more room in your mind too.",
    ],
  },

  // ── 활동과 경험 ───────────────────────────────────────────────────────────
  "activity.absorption": {
    family: "activity",
    label: "Losing myself in something",
    description: "Being so absorbed in one thing that you lose track of time",
    frameworkIds: ["flow"],
    basis: "Flow, being deeply absorbed in something with the right amount of challenge, is said to be satisfying in itself.",
    variants: [
      "Getting so absorbed that you lose track of time seems to fill you up.",
      "When you're absorbed in something you like, the noise in your head seems to clear.",
      "Time when you can fully focus seems to be a kind of rest for you.",
    ],
  },
  "activity.completion": {
    family: "activity",
    label: "Getting it done",
    description: "The feeling of finishing or accomplishing a task, some work, or a plan",
    frameworkIds: ["sdt.needs"],
    basis: "Competence, the sense that \"I can do this,\" is one of our basic psychological needs.",
    variants: [
      "The clean feeling of finishing something seems to give you a lot of strength.",
      "Even if it isn't perfect, knowing it's done seems to move you forward.",
      "When you finish something you had to do, you seem to put down a weight as well.",
    ],
  },
  "activity.incremental_progress": {
    family: "activity",
    label: "Progress, one step at a time",
    description: "The satisfaction of breaking work into small steps and moving forward bit by bit",
    frameworkIds: ["sdt.needs"],
    basis: "The sense of getting a little better builds competence, the feeling that \"I can do this.\"",
    variants: [
      "You seem to feel proud when you break something big into small steps and do them one by one.",
      "Knowing you're moving forward step by step seems to reassure you.",
      "You seem to get energy when you notice that you're getting there, even slowly.",
    ],
  },
  "activity.growth": {
    family: "activity",
    label: "Learning and growing",
    description: "Learning something new or feeling that you are better than before",
    frameworkIds: ["sdt.needs"],
    basis: "Learning and growing connects to basic needs such as competence and autonomy.",
    variants: [
      "You seem to feel more joy when you learn something new or do better than yesterday.",
      "Seeing that you're growing little by little seems to matter to you.",
      "You seem to enjoy the very act of learning something you didn't know.",
    ],
  },
  "activity.savoring": {
    family: "activity",
    label: "Taking it slowly",
    description: "Staying with a good moment without rushing, and savoring it",
    frameworkIds: ["savoring"],
    basis: "Savoring, keeping your attention on a good moment and enjoying it fully, helps a positive experience last.",
    variants: [
      "Happiness seems to last longer when you enjoy a good moment without rushing.",
      "Staying a while with a small pleasure seems to be a rest for you.",
      "You seem to be most at ease when you can savor the moment you're in.",
    ],
  },
  "activity.sensory_pleasure": {
    family: "activity",
    label: "Pleasures of the senses",
    description: "Enjoying something with your senses right now: good food, warmth, a scent, a sound",
    frameworkIds: ["savoring"],
    basis: "Paying attention to tastes, sounds, and scents is also a way of savoring a good moment.",
    variants: [
      "Small pleasures you can taste, hear, or feel seem to change the mood of your day.",
      "Fully feeling something you like with your senses seems to be a small happiness for you.",
      "Even one small thing that wakes up your senses seems to change how you feel.",
    ],
  },
  "activity.reminiscence": {
    family: "activity",
    label: "Good memories coming back",
    description: "A song, a place, or a photo bringing back a good memory",
    frameworkIds: ["savoring"],
    basis: "Bringing back good memories and enjoying them again is also a form of savoring.",
    variants: [
      "Remembering good times seems to give you warmth even now.",
      "Like meeting an old memory at {place}, you seem to treasure moments when you can savor the past again.",
      "One memory brought back by something small seems to soften your day.",
    ],
  },

  // ── 인정과 용기 ───────────────────────────────────────────────────────────
  "value.recognition": {
    family: "care",
    label: "Being recognized",
    description: "Someone noticing your effort or your opinion and receiving it well",
    frameworkIds: ["sdt.needs", "gratitude.benefit-appraisal"],
    basis: "Feeling that our effort is accepted feeds both competence and the sense of connection.",
    variants: [
      "You seem to get a lot of strength when someone notices your effort or your ideas.",
      "Like {person} noticing your hard work, being recognized for what you put in seems to stay with you.",
      "When your opinion is received well, you seem to find the courage to speak up again.",
    ],
  },
  "self.courage": {
    family: "self",
    label: "Being brave",
    description: "Choosing to speak up or try, even though you were nervous or hesitant",
    frameworkIds: ["kssas.public", "sdt.needs"],
    basis: "This is a view that notices the choices and attitude you showed in the scene. The sense that you chose it yourself connects to autonomy.",
    variants: [
      "You seem to trust yourself a little more when you decide to try even though you're nervous.",
      "You seem to feel very proud when you get past your hesitation and say what you think.",
      "The fact that you were brave seems to mean more to you than how it turned out.",
    ],
  },

  // ── 가치와 리듬 ───────────────────────────────────────────────────────────
  "value.choice": {
    family: "value",
    label: "My choice, my pace",
    description: "Choosing the way and the pace you want, or having time to yourself",
    frameworkIds: ["sdt.needs"],
    basis: "Autonomy, the sense that you are choosing for yourself, is one of our basic psychological needs.",
    variants: [
      "You seem to feel at ease when you can choose your own way and your own pace.",
      "You seem to be more satisfied with time you chose than with a schedule someone set for you.",
      "Deciding for yourself seems to make the day feel like yours.",
    ],
  },
  "value.balance": {
    family: "value",
    label: "Pausing to find balance",
    description: "Pausing in the middle of a busy flow, resting, and finding your balance again",
    frameworkIds: ["restoration"],
    basis: "Research suggests that stepping away from what we have to do helps restore tired attention.",
    variants: [
      "Short pauses in a busy day seem to keep you in balance.",
      "Moments to breathe, away from what you have to do, seem to be something you really need.",
      "You seem to feel steadier when rest and work are in balance.",
    ],
  },
  "value.time_margin": {
    family: "value",
    label: "A little extra time",
    description: "Room that appears because time was saved or there was no need to rush",
    frameworkIds: ["sdt.needs"],
    basis: "Having room to move at your own pace connects to autonomy, the sense that you run your own day.",
    variants: [
      "You seem to have a calmer day when you have time and don't need to rush.",
      "Even a little spare time seems to put you at ease, because you can move at your own pace.",
      "A morning or an evening without being chased by time seems to matter to you more than you thought.",
    ],
  },

  // ── 감정 ──────────────────────────────────────────────────────────────────
  "emotion.relief": {
    family: "emotion",
    label: "Letting go of tension",
    description: "Tension or worry easing into relief",
    frameworkIds: ["kssas.private"],
    basis: "This is the view of private self-awareness: noticing your own feelings and reactions as they were.",
    variants: [
      "When the tension eases, you seem to notice how hard you had been trying.",
      "Being able to let go of tension seems to leave you more grateful than you expected.",
      "Small moments when you can relax seem to be the rest you need.",
    ],
  },
  "emotion.anticipation": {
    family: "emotion",
    label: "Looking forward to something",
    description: "Waiting for something to come, and feeling excited about it",
    frameworkIds: ["savoring", "kssas.private"],
    basis: "Enjoying something good before it happens is also a form of savoring.",
    variants: [
      "Looking forward to something seems to give you energy for today as well.",
      "Everyday life seems livelier when there's something you're waiting for.",
      "Even one small plan makes you look forward to the day, so excitement seems to be important energy for you.",
    ],
  },
  "emotion.mixed": {
    family: "emotion",
    label: "Mixed feelings",
    description: "Different feelings together, such as being glad and a little sad",
    frameworkIds: ["kssas.private"],
    basis: "This is the view of private self-awareness: noticing feelings as they are, even when they don't settle into one.",
    variants: [
      "Even when you're both glad and a little sad, you seem to be able to find the part you're thankful for.",
      "You seem to feel easier when you accept a day that doesn't settle into one feeling.",
      "Even when your feelings are complicated, part of you seems to hold on to the good moment.",
    ],
  },

  // ── 나를 돌보는 방식 ──────────────────────────────────────────────────────
  "self.support": {
    family: "self",
    label: "What steadies me",
    description: "Surroundings and actions that help you on a heavy day",
    frameworkIds: ["self-distancing.observer"],
    basis: "When you step back, you can see what held you up even on a hard day.",
    variants: [
      "On a heavy day, you seem to have noticed that one small action can hold you up.",
      "Knowing what gets you through a hard day seems to help you.",
      "Having your own way of comforting yourself when you're worn out seems reassuring to you.",
    ],
  },
  "self.compassion": {
    family: "self",
    label: "Being kind to myself",
    description: "Understanding, not judging, yourself in a hard moment or when you are not perfect",
    frameworkIds: ["self-compassion"],
    basis: "Treating yourself with kindness in a hard moment, instead of pushing yourself, is called self-compassion.",
    variants: [
      "You seem to feel a little lighter when you understand yourself in a hard moment instead of pushing yourself.",
      "Telling yourself it's okay not to be perfect seems to be something you need.",
      "When you recognize how hard you tried, you seem to find your strength again.",
    ],
  },
};

export const LENS_IDS = Object.keys(LENSES) as (keyof typeof LENSES)[];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns all source citations used by the given framework IDs (deduplicated).
 */
export function sourcesFor(frameworkIds: string[]): Array<LensSource & { framework: string }> {
  const seen = new Set<string>();
  const result: Array<LensSource & { framework: string }> = [];
  for (const id of frameworkIds) {
    const sourceKey = FRAMEWORKS[id]?.source;
    if (!sourceKey || seen.has(sourceKey)) continue;
    seen.add(sourceKey);
    result.push({ ...SOURCES[sourceKey], framework: FRAMEWORKS[id].label });
  }
  return result;
}

/**
 * Maps a lens family to the user-facing category label used in Discoveries.
 */
export const FAMILY_TO_CATEGORY: Record<LensFamily, string> = {
  relationship: "People",
  care: "People",
  environment: "Places",
  activity: "Activities",
  emotion: "Feelings",
  self: "Me",
  value: "Me",
};
