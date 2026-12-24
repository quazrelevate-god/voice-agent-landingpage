/**
 * The five "A day on the line with Maya" stories.
 *
 * These are EXAMPLE calls, written to show how Maya behaves. They are not
 * recordings of real customers and the page labels them that way. Story 2 is
 * rendered by the call player (see `call-demo.ts`), so it has no `lines` here.
 *
 * `note` is the key note: one short line on what Maya just did.
 */

import { REAL_CALL } from "./call-demo";
import { TRANSLATIONS, type Lang } from "./stories-i18n";

export type StoryLineKind = "caller" | "maya" | "summary";

export interface StoryLine {
  who: StoryLineKind;
  text: string;
  note?: string;
}

export interface Story {
  id: string;
  /** Time of day on the clock stamp. */
  time: string;
  title: string;
  situation: string;
  /** Omitted for the story that is played by the call player. */
  lines?: StoryLine[];
  /** Without Maya / With Maya, or a single line where a contrast does not fit. */
  before: string;
  after: string;
}

export const STORIES: Story[] = [
  {
    id: "after-hours",
    time: "9:40 pm",
    title: "The enquiry nobody was there for",
    situation: "The office closed at six. A serious buyer finally has time to call.",
    lines: [
      {
        who: "maya",
        text: "Hi, thanks for calling. I am Maya, the assistant here. The team has gone home for the day, but I can help you right now. What are you looking for?",
        note: "Picks up on the first ring, after hours",
      },
      {
        who: "caller",
        text: "I saw your ad this afternoon. We are planning an order well above what we usually place, and I need to understand how this works.",
      },
      {
        who: "maya",
        text: "That helps. Roughly how big is the order, and when do you need to decide by?",
        note: "Qualifies before it pitches",
      },
      { who: "caller", text: "Two or three times our usual. We want to finalise this month." },
      {
        who: "maya",
        text: "That is one for the senior team. I can put you with Ruban tomorrow at nine thirty. Does that work?",
        note: "Books the meeting before the caller hangs up",
      },
      { who: "caller", text: "Yes, that works." },
    ],
    before: "A missed call, and a callback at eleven the next morning, after two competitors have already spoken to them.",
    after: "A booked meeting, and a team that starts the day already knowing the size and the deadline.",
  },
  {
    id: "price",
    time: "11:15 am",
    title: "\u201CWhat does this cost?\u201D",
    situation: "The caller wants a price before anything else. This one is played in full below.",
    before: "A phone menu reads out its options. The caller presses nothing and hangs up.",
    after: "The price question is answered, the call volume is learned, and a meeting is booked.",
  },
  {
    id: "person",
    time: "12:30 pm",
    title: "\u201CAm I talking to a person?\u201D",
    situation: "Halfway through the call, the caller asks the question every caller eventually asks.",
    lines: [
      { who: "caller", text: "Wait, is this a recording? Am I talking to a person?" },
      {
        who: "maya",
        text: "I am an assistant, not a person. I can help with most things right now, or put you with Ruban this afternoon. Which is easier?",
        note: "Asked directly, it says so",
      },
      { who: "caller", text: "Okay. Then just tell me how long delivery takes." },
      {
        who: "maya",
        text: "It depends on the size of the order. For most it is within three weeks, and Ruban can confirm the exact date.",
        note: "No dead air. Carries on and keeps the caller in control",
      },
    ],
    before: "Please hold. Your call is important to us.",
    after: "An honest answer in the first second, and a caller who stays on the line.",
  },
  {
    id: "handoff",
    time: "3:00 pm",
    title: "The handoff",
    situation: "The caller is ready, but wants a person to go through the terms.",
    lines: [
      { who: "caller", text: "I am ready to go ahead, but I want to talk to someone about the contract terms." },
      {
        who: "maya",
        text: "That is a conversation for a person, so I am passing you to Ruban now. He knows what we have covered, so you will not need to repeat yourself.",
        note: "Knows exactly where to stop",
      },
      {
        who: "summary",
        text: "Sent to Ruban: large order, wants to finalise this month, delivery timing already discussed, now needs contract terms.",
        note: "Passes a summary, not a cold transfer",
      },
    ],
    before: "A cold transfer. The caller explains everything again to someone who has no idea who they are.",
    after: "Your closer picks up already knowing the size, the deadline and the question.",
  },
  {
    id: "follow-up",
    time: "6:00 pm",
    title: "The follow-up that happens",
    situation: "At noon a caller said they were in a meeting and asked to be called after five.",
    lines: [
      {
        who: "maya",
        text: "Hi, this is Maya, calling back as I said I would. Is now a good time?",
        note: "Calls back when it said it would",
      },
      { who: "caller", text: "Yes, go ahead." },
      {
        who: "maya",
        text: "Last time you said delivery dates would decide this. Ruban has a slot tomorrow at ten to go through them. Shall I book it?",
        note: "Remembers what the caller said",
      },
      { who: "caller", text: "Yes please." },
    ],
    before: "\u201CI will call them back\u201D, then Tuesday happens.",
    after: "The follow-up everyone agreed to does not depend on someone remembering.",
  },
];

/**
 * Every line of a story, in order. The pricing story has no `lines` of its
 * own because the stacked fallback plays it through the call player, so its
 * lines are taken from the player's script here.
 */
export function storyLines(story: Story): StoryLine[] {
  if (story.lines) return story.lines;
  return REAL_CALL.map((l) => ({
    who: l.who === "agent" ? "maya" : "caller",
    text: l.text,
    note: l.note,
  }));
}

/**
 * A story in the chosen language.
 *
 * English is the source above, so it is returned untouched. For the others
 * the words are swapped from stories-i18n.ts while everything structural —
 * the id, the clock time, who speaks which line — stays as it is here. A line
 * with no translation falls back to its English text rather than vanishing.
 */
export function localizedStory(story: Story, lang: Lang): Story {
  if (lang === "en") return story;
  const t = TRANSLATIONS[lang]?.[story.id];
  const base = storyLines(story);
  if (!t) return { ...story, lines: base };

  return {
    ...story,
    title: t.title,
    situation: t.situation,
    before: t.before,
    after: t.after,
    lines: base.map((line, i) => ({
      who: line.who,
      text: t.lines[i]?.text ?? line.text,
      note: t.lines[i]?.note ?? line.note,
    })),
  };
}

/**
 * Audio for one spoken line in story mode.
 *
 * ── HOW TO SWAP IN REAL RECORDINGS ────────────────────────────────────────
 * The files in public/calls/en/<story-id>/ are placeholder voices made with a
 * text-to-speech engine. To replace one, save your recording over it with the
 * same name (01.mp3, 02.mp3 ...). The number is the line's position in the
 * story, counting from 1. Handoff summary lines are not spoken, so they have
 * no file.
 *
 * For Tamil or Hindi, record into public/calls/ta/ or public/calls/hi/ with
 * the same folder and file names, then set that language to true in
 * LANG_HAS_AUDIO (stories-i18n.ts) so the sound control appears for it.
 * ──────────────────────────────────────────────────────────────────────────
 */
export function lineAudioSrc(storyId: string, lineIndex: number, lang: Lang = "en"): string {
  return `/calls/${lang}/${storyId}/${String(lineIndex + 1).padStart(2, "0")}.mp3`;
}
