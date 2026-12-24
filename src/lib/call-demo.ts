/**
 * Transcript data for the call player in Story 2 ("What does this cost?").
 *
 * ── HOW TO SWAP IN THE REAL RECORDING ─────────────────────────────────────
 * 1. Drop the audio file at:  public/call-sample.mp3
 *    (any format the browser plays: .mp3, .m4a, .ogg, .wav)
 * 2. Edit REAL_CALL below so each line's `t` is the second that line starts
 *    in the recording, and set DURATION to the recording's length.
 * 3. That is the whole change. No component edits needed.
 *
 * Until the file exists, the player runs in simulated mode: the transcript
 * plays on a timer and the waveform animates from the script instead of from
 * real audio. The page never looks broken while you record.
 * ──────────────────────────────────────────────────────────────────────────
 */

export type Speaker = "caller" | "agent";

export interface CallLine {
  /** Seconds into the recording when this line starts. */
  t: number;
  who: Speaker;
  text: string;
  /**
   * Optional key note pointing out what the agent just did. Keep these
   * short, they render as a small label beside the line.
   */
  note?: string;
}

/** Audio file the player looks for. */
export const CALL_AUDIO_SRC = "/call-sample.mp3";

/** Length of the recording in seconds. Used by simulated mode. */
export const DURATION = 40;

/** What the agent is called on the call. Shown in the transcript gutter. */
export const AGENT_NAME = "Maya";

/**
 * The example call. Replace the text and timings with your own recording.
 * Keep it under a minute: this is a proof point, not a demo reel.
 */
export const REAL_CALL: CallLine[] = [
  { t: 0.0, who: "caller", text: "Hi, I saw your ad. What does this actually cost?" },
  {
    t: 3.6,
    who: "agent",
    text: "Happy to get you a number. It moves with your call volume, so can I ask roughly how many calls you take a week?",
    note: "Answers the question first, then asks for what it needs",
  },
  { t: 11.0, who: "caller", text: "Around three hundred. Look, I only have a minute." },
  {
    t: 15.0,
    who: "agent",
    text: "Then I will be quick. Three hundred a week puts you in our mid tier.",
    note: "Hears the time pressure and shortens itself",
  },
  { t: 20.4, who: "caller", text: "Fine. So what happens next?" },
  {
    t: 23.0,
    who: "agent",
    text: "Rather than quote you a number that is wrong, let me put you with Ruban on Thursday. Morning or afternoon?",
    note: "Does not guess a price. Moves the caller to a person",
  },
  { t: 31.0, who: "caller", text: "Morning." },
  {
    t: 33.0,
    who: "agent",
    text: "Done, ten o'clock Thursday. You will get a message with the link in a minute.",
    note: "The lead is booked before they put the phone down",
  },
];
