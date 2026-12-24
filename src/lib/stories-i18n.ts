/**
 * Story mode in English, Tamil and Hindi.
 *
 * Only story mode is translated. The rest of the page stays in English, which
 * is what the visitor has been reading by the time they reach it.
 *
 * ── WHAT REGISTER THESE ARE IN ────────────────────────────────────────────
 * The Tamil is spoken Chennai business Tamil, not literary Tamil: the Tanglish
 * people actually use on a work call, with the English words left in English
 * (order, delivery, meeting, confirm) because that is how they are said. It
 * stays polite — the -ங்க endings are kept throughout — so it reads as a
 * professional assistant and not as slang.
 *
 * Both the Tamil and the Hindi were written by Claude and have not been
 * checked by a native speaker. Have someone who sells in these languages read
 * them before this goes in front of customers. Edit the strings here; nothing
 * else changes.
 * ──────────────────────────────────────────────────────────────────────────
 *
 * ── TO ADD A LANGUAGE ─────────────────────────────────────────────────────
 * 1. Add its code to `Lang` and an entry to `LANGUAGES`.
 * 2. Add a block to `UI`.
 * 3. Add a block to `TRANSLATIONS` with the same five story ids, and the same
 *    number of lines per story as the English in stories.ts (6, 8, 4, 3, 4).
 * ──────────────────────────────────────────────────────────────────────────
 */

export type Lang = "en" | "ta" | "hi";

export const LANGUAGES: { id: Lang; label: string; native: string }[] = [
  { id: "en", label: "English", native: "English" },
  { id: "ta", label: "Tamil", native: "தமிழ்" },
  { id: "hi", label: "Hindi", native: "हिन्दी" },
];

/**
 * Which languages have recordings behind them.
 *
 * The placeholder voices in public/calls/en were made with an English
 * text-to-speech engine, so they only fit the English script. Record Tamil or
 * Hindi into public/calls/ta/<story-id>/01.mp3 and so on, flip the flag here,
 * and the sound control appears for that language too.
 */
export const LANG_HAS_AUDIO: Record<Lang, boolean> = { en: true, ta: false, hi: false };

export interface UiText {
  eyebrow: string;
  heading: string;
  intro: string;
  disclaimer: string;
  /** "{n}" and "{total}" are filled in where it is shown. */
  storyOf: string;
  exampleCall: string;
  counterLabel: string;
  whatAgentDid: string;
  caller: string;
  agent: string;
  handoffSummary: string;
  without: string;
  with: string;
  scrollHint: string;
  scrollHintShort: string;
  soundOn: string;
  soundOnSuffix: string;
  soundOff: string;
  skip: string;
  incoming: string;
  chooseLabel: string;
  replayLabel: string;
}

export const UI: Record<Lang, UiText> = {
  en: {
    eyebrow: "Maya in action",
    heading: "A day on the line with Maya.",
    intro:
      "Five calls, one working day. Scroll, and each call plays out. Watch for the orange notes: they point out what Maya just did.",
    disclaimer:
      "Maya is the name of the agent in these example calls. They are written to show how it behaves, not recordings of customers.",
    storyOf: "Story {n} of {total}",
    exampleCall: "Example call",
    counterLabel: "Example call",
    whatAgentDid: "What Maya just did: ",
    caller: "Caller",
    agent: "Maya",
    handoffSummary: "Handoff summary",
    without: "Without Maya",
    with: "With Maya",
    scrollHint: "Scroll to play the call",
    scrollHintShort: "Scroll to play",
    soundOn: "Sound on",
    soundOnSuffix: " · demo voices",
    soundOff: "Sound off",
    skip: "Skip",
    incoming: "Incoming call",
    chooseLabel: "Choose a language to begin",
    replayLabel: "Play it again in",
  },

  ta: {
    eyebrow: "மாயா action-ல",
    heading: "மாயாவோட ஒரு working day.",
    intro:
      "அஞ்சு calls, ஒரு working day. Scroll பண்ணுங்க, ஒவ்வொரு call-ம் play ஆகும். Orange notes-ஐ கவனிங்க: மாயா இப்போ என்ன பண்ணுச்சு-ன்னு அது சொல்லும்.",
    disclaimer:
      "இந்த example calls-ல agent-ஓட பேர் மாயா. இது எப்படி work பண்ணுது-ன்னு காட்டறதுக்காக எழுதப்பட்டது, customer calls-ஓட recordings இல்ல.",
    storyOf: "Story {n} / {total}",
    exampleCall: "Example call",
    counterLabel: "Call",
    whatAgentDid: "மாயா இப்போ பண்ணது: ",
    caller: "Caller",
    agent: "மாயா",
    handoffSummary: "Handover summary",
    without: "மாயா இல்லாம",
    with: "மாயாவோட",
    scrollHint: "Call play பண்ண scroll பண்ணுங்க",
    scrollHintShort: "Scroll பண்ணுங்க",
    soundOn: "Sound on",
    soundOnSuffix: "",
    soundOff: "Sound off",
    skip: "Skip",
    incoming: "Incoming call",
    chooseLabel: "Start பண்ண language select பண்ணுங்க",
    replayLabel: "திரும்ப play பண்ண",
  },

  hi: {
    eyebrow: "माया काम करते हुए",
    heading: "माया के साथ एक दिन।",
    intro:
      "पाँच कॉल, एक कामकाजी दिन। स्क्रॉल कीजिए, और हर कॉल अपने आप चलती है। नारंगी नोट देखिए: वे बताते हैं कि माया ने अभी क्या किया।",
    disclaimer:
      "इन उदाहरण कॉलों में एजेंट का नाम माया है। ये यह दिखाने के लिए लिखी गई हैं कि वह कैसे काम करता है, ये ग्राहकों की रिकॉर्डिंग नहीं हैं।",
    storyOf: "कहानी {n} / {total}",
    exampleCall: "उदाहरण कॉल",
    counterLabel: "कॉल",
    whatAgentDid: "माया ने अभी क्या किया: ",
    caller: "कॉल करने वाला",
    agent: "माया",
    handoffSummary: "सौंपने का सारांश",
    without: "माया के बिना",
    with: "माया के साथ",
    scrollHint: "कॉल चलाने के लिए स्क्रॉल करें",
    scrollHintShort: "चलाने के लिए स्क्रॉल",
    soundOn: "ध्वनि चालू",
    soundOnSuffix: "",
    soundOff: "ध्वनि बंद",
    skip: "छोड़ें",
    incoming: "आने वाली कॉल",
    chooseLabel: "शुरू करने के लिए भाषा चुनें",
    replayLabel: "फिर से चलाएँ",
  },
};

export interface StoryText {
  title: string;
  situation: string;
  before: string;
  after: string;
  /** Same order and count as the English lines in stories.ts. */
  lines: { text: string; note?: string }[];
}

/** English lives in stories.ts; only the other languages are listed here. */
export const TRANSLATIONS: Record<Exclude<Lang, "en">, Record<string, StoryText>> = {
  ta: {
    "after-hours": {
      title: "Attend பண்ண ஆளே இல்லாத enquiry",
      situation: "Office ஆறு மணிக்கே close ஆயிடுச்சு. ஒரு serious buyer-க்கு இப்பதான் call பண்ண time கிடைச்சிருக்கு.",
      lines: [
        {
          text: "வணக்கம், call பண்ணதுக்கு நன்றி. நான் மாயா, இங்க assistant-ஆ இருக்கேன். Team இன்னைக்கு கிளம்பிட்டாங்க, ஆனா நான் இப்பவே help பண்ண முடியும். என்ன requirement-ன்னு சொல்லுங்க.",
          note: "Office close ஆன பிறகும் first ring-லயே attend பண்ணுது",
        },
        {
          text: "இன்னைக்கு மதியம் உங்க ad பார்த்தேன். நாங்க usual-ஆ போடுறதை விட ரொம்ப பெரிய order ஒண்ணு plan பண்றோம். இது எப்படி work ஆகும்-ன்னு தெரிஞ்சுக்கணும்.",
        },
        {
          text: "புரியுது. Order size approximately எவ்வளவு, எத்தனை நாளுக்குள்ள decide பண்ணணும்?",
          note: "Pitch பண்றதுக்கு முன்னாடியே qualify பண்ணுது",
        },
        { text: "எங்க usual-ஐ விட ரெண்டு மூணு மடங்கு. இந்த மாசத்துக்குள்ள finalise பண்ணணும்." },
        {
          text: "இந்த size senior team பார்க்கணும். நாளைக்கு காலை ஒன்பதரை மணிக்கு Ruban-கூட பேச arrange பண்றேன், சரியா இருக்குமா?",
          note: "Call முடியறதுக்குள்ளயே meeting book பண்ணுது",
        },
        { text: "ஆமா, அது ok." },
      ],
      before: "ஒரு missed call. மறுநாள் காலை பதினொரு மணிக்கு callback — அதுக்குள்ள ரெண்டு competitors அவங்ககிட்ட பேசியாச்சு.",
      after: "Meeting book ஆயிடுச்சு. Order size-ம் deadline-ம் தெரிஞ்சே team நாளைய day-ஐ start பண்ணுது.",
    },
    price: {
      title: "“இதுக்கு என்ன cost?”",
      situation: "Call பண்றவருக்கு எல்லாத்துக்கும் முன்னாடி price வேணும். இந்த call முழுசா கீழ play ஆகுது.",
      lines: [
        { text: "வணக்கம், உங்க ad பார்த்தேன். இதுக்கு actual-ஆ என்ன cost ஆகும்?" },
        {
          text: "கண்டிப்பா price சொல்றேன். அது உங்க call volume-ஐ பொறுத்து மாறும், so வாரத்துக்கு approximately எத்தனை calls வருது-ன்னு தெரிஞ்சுக்கலாமா?",
          note: "முதல்ல question-க்கு answer, அப்புறம் தனக்கு வேண்டியதை கேட்குது",
        },
        { text: "சுமார் முன்னூறு. பாருங்க, என்கிட்ட ஒரு நிமிஷம்தான் இருக்கு." },
        {
          text: "அப்போ short-ஆ சொல்றேன். வாரத்துக்கு முன்னூறு-ன்னா நீங்க எங்க mid tier-ல வர்றீங்க.",
          note: "Time pressure-ஐ புரிஞ்சுக்கிட்டு பேச்சை சுருக்குது",
        },
        { text: "சரி. அடுத்து என்ன?" },
        {
          text: "அப்போன்னா, ஒரு price சொல்லி confuse பண்றதுக்கு பதிலா, வியாழக்கிழமை Ruban-கூட பேச arrange பண்றேன். Morning-ஆ, afternoon-ஆ?",
          note: "Price-ஐ guess பண்ணல. Call-ஐ ஒரு ஆள்கிட்ட pass பண்ணுது",
        },
        { text: "Morning." },
        {
          text: "Done, வியாழக்கிழமை பத்து மணி. ஒரு நிமிஷத்துல meeting link உங்க phone-க்கு வரும்.",
          note: "Phone வைக்கறதுக்குள்ளயே lead book ஆயிடுச்சு",
        },
      ],
      before: "Phone menu தன்னோட options-ஐ read பண்ணிட்டே இருக்கு. Call பண்றவர் எதையும் press பண்ணாம phone-ஐ வச்சிடுறார்.",
      after: "Price question-க்கு answer கிடைக்குது, call volume தெரியுது, meeting-ம் book ஆகுது.",
    },
    person: {
      title: "“நான் பேசறது ஆள்கிட்டயா?”",
      situation: "Call-ஓட நடுவுல, எல்லா caller-ம் கடைசியா கேட்குற அதே question-ஐ அவரும் கேட்குறார்.",
      lines: [
        { text: "ஒரு நிமிஷம், இது recording-ஆ? நான் பேசறது ஆள்கிட்டயா, இல்ல machine-கிட்டயா?" },
        {
          text: "நான் ஒரு assistant, ஆள் இல்ல. பெரும்பாலான விஷயத்துக்கு இப்பவே help பண்ண முடியும், இல்லன்னா இன்னைக்கு afternoon Ruban-கூட பேச arrange பண்றேன். எது convenient?",
          note: "Direct-ஆ கேட்டா, மறைக்காம direct-ஆ சொல்லுது",
        },
        { text: "சரி. அப்போ delivery-க்கு எவ்வளவு நாள் ஆகும்-ன்னு மட்டும் சொல்லுங்க." },
        {
          text: "அது order size-ஐ பொறுத்தது. பெரும்பாலும் மூணு வாரத்துக்குள்ள முடிஞ்சிடும், exact date-ஐ Ruban confirm பண்ணுவார்.",
          note: "Dead air இல்ல. பேச்சை continue பண்ணி caller-ஐ control-ல வச்சிருக்கு",
        },
      ],
      before: "Please hold. உங்க call எங்களுக்கு முக்கியம்.",
      after: "முதல் நொடியிலயே honest answer. அதனால caller phone-ஐ cut பண்ணாம தொடர்றார்.",
    },
    handoff: {
      title: "சரியான நேரத்துல handover",
      situation: "Caller order போட ready. ஆனா contract terms-ஐ ஒரு ஆள்கிட்ட பேசணும்-ன்னு கேட்குறார்.",
      lines: [
        { text: "நான் order போட ready, ஆனா contract terms பத்தி யார்கிட்டயாவது பேசணும்." },
        {
          text: "அது ஒரு ஆள்கிட்ட பேச வேண்டிய விஷயம். இப்பவே Ruban-கிட்ட connect பண்றேன். நாம இதுவரைக்கும் பேசினது அவருக்கு தெரியும், நீங்க திரும்ப சொல்ல வேண்டாம்.",
          note: "எங்க நிக்கணும்-ன்னு சரியா தெரியுது",
        },
        {
          text: "Ruban-க்கு அனுப்பியாச்சு: பெரிய order, இந்த மாசத்துக்குள்ள finalise பண்ணணும், delivery timing ஏற்கனவே பேசியாச்சு, இப்போ contract terms வேணும்.",
          note: "Cold transfer இல்ல, முழு summary-யோட handover",
        },
      ],
      before: "Cold transfer. Caller தன்னைப் பத்தி ஒண்ணும் தெரியாத ஒருத்தர்கிட்ட எல்லாத்தையும் முதல்ல இருந்து திரும்ப சொல்றார்.",
      after: "உங்க closer order size, deadline, question எல்லாம் தெரிஞ்சே பேச ஆரம்பிக்கிறார்.",
    },
    "follow-up": {
      title: "உண்மையிலயே நடக்குற follow-up",
      situation: "மதியம் ஒரு caller meeting-ல இருக்கேன்-னு சொல்லி, அஞ்சு மணிக்கு அப்புறம் call பண்ண சொன்னார்.",
      lines: [
        {
          text: "வணக்கம், நான் மாயா, சொன்னபடி call back பண்றேன். இப்போ பேசலாமா?",
          note: "சொன்ன time-லயே call back பண்ணுது",
        },
        { text: "ஆமா, சொல்லுங்க." },
        {
          text: "போன தடவை delivery dates-தான் இதை decide பண்ணும்-னு சொன்னீங்க. அதை பேச நாளைக்கு பத்து மணிக்கு Ruban-கிட்ட slot இருக்கு. Book பண்ணட்டுமா?",
          note: "Caller சொன்னதை ஞாபகம் வச்சிருக்கு",
        },
        { text: "ஆமா, பண்ணுங்க." },
      ],
      before: "“நான் call back பண்றேன்”-னு சொல்லுவாங்க. அப்புறம் வேலை வந்து அது மறந்தே போயிடும்.",
      after: "எல்லாரும் ஒத்துக்கிட்ட follow-up, யாரோட ஞாபகத்தையும் depend பண்ணாம நடக்குது.",
    },
  },

  hi: {
    "after-hours": {
      title: "वह पूछताछ जिसके लिए कोई मौजूद नहीं था",
      situation: "दफ़्तर छह बजे बंद हो गया। एक गंभीर ख़रीदार को अब जाकर फ़ोन करने का समय मिला है।",
      lines: [
        {
          text: "नमस्ते, फ़ोन करने के लिए धन्यवाद। मैं माया हूँ, यहाँ की सहायक। टीम आज के लिए घर जा चुकी है, लेकिन मैं अभी आपकी मदद कर सकती हूँ। आपको क्या चाहिए?",
          note: "दफ़्तर बंद होने के बाद भी पहली घंटी पर जवाब",
        },
        {
          text: "मैंने आज दोपहर आपका विज्ञापन देखा। हम अपने सामान्य ऑर्डर से कहीं बड़ा ऑर्डर देने की सोच रहे हैं, और मुझे समझना है कि यह कैसे काम करता है।",
        },
        {
          text: "यह मददगार है। ऑर्डर लगभग कितना बड़ा है, और आपको कब तक फ़ैसला करना है?",
          note: "बेचने से पहले ज़रूरत परखता है",
        },
        { text: "हमारे सामान्य से दो-तीन गुना। हम इसी महीने में तय करना चाहते हैं।" },
        {
          text: "यह वरिष्ठ टीम का मामला है। मैं कल सुबह साढ़े नौ बजे रुबन से आपकी बात करा सकती हूँ। ठीक रहेगा?",
          note: "फ़ोन रखने से पहले ही मीटिंग तय कर देता है",
        },
        { text: "हाँ, ठीक है।" },
      ],
      before: "एक छूटी हुई कॉल, और अगली सुबह ग्यारह बजे वापस फ़ोन — तब तक दो प्रतिस्पर्धी उनसे बात कर चुके होते हैं।",
      after: "तय हुई मीटिंग, और एक टीम जो दिन की शुरुआत ही ऑर्डर का आकार और समयसीमा जानकर करती है।",
    },
    price: {
      title: "“इसकी क़ीमत क्या है?”",
      situation: "फ़ोन करने वाले को सबसे पहले क़ीमत चाहिए। यह कॉल नीचे पूरी सुनाई देती है।",
      lines: [
        { text: "नमस्ते, मैंने आपका विज्ञापन देखा। असल में इसकी क़ीमत क्या है?" },
        {
          text: "ज़रूर, मैं आपको एक आँकड़ा देती हूँ। यह आपकी कॉल संख्या के हिसाब से बदलता है, तो क्या मैं पूछ सकती हूँ कि हफ़्ते में लगभग कितनी कॉल आती हैं?",
          note: "पहले सवाल का जवाब, फिर अपनी ज़रूरत की बात",
        },
        { text: "लगभग तीन सौ। देखिए, मेरे पास बस एक मिनट है।" },
        {
          text: "तो मैं छोटा रखती हूँ। हफ़्ते में तीन सौ का मतलब आप हमारे मध्यम स्तर में आते हैं।",
          note: "समय की कमी भाँपकर बात छोटी करता है",
        },
        { text: "ठीक है। तो आगे क्या?" },
        {
          text: "ग़लत आँकड़ा बताने के बजाय, मैं गुरुवार को रुबन से आपकी बात करा देती हूँ। सुबह या दोपहर?",
          note: "क़ीमत का अंदाज़ा नहीं लगाता। कॉल किसी व्यक्ति को सौंपता है",
        },
        { text: "सुबह।" },
        {
          text: "हो गया, गुरुवार दस बजे। एक मिनट में लिंक के साथ संदेश आ जाएगा।",
          note: "फ़ोन रखने से पहले ही लीड दर्ज हो जाती है",
        },
      ],
      before: "फ़ोन मेन्यू अपने विकल्प पढ़ता रहता है। कॉल करने वाला कुछ भी दबाए बिना फ़ोन रख देता है।",
      after: "क़ीमत का सवाल सुलझता है, कॉल संख्या पता चलती है, और मीटिंग तय हो जाती है।",
    },
    person: {
      title: "“क्या मैं किसी व्यक्ति से बात कर रहा हूँ?”",
      situation: "कॉल के बीच में, वह वही सवाल पूछता है जो हर कोई आख़िरकार पूछता है।",
      lines: [
        { text: "रुकिए, क्या यह कोई रिकॉर्डिंग है? क्या मैं किसी व्यक्ति से बात कर रहा हूँ?" },
        {
          text: "मैं एक सहायक हूँ, व्यक्ति नहीं। ज़्यादातर चीज़ों में मैं अभी मदद कर सकती हूँ, या आज दोपहर रुबन से बात करा सकती हूँ। क्या आसान रहेगा?",
          note: "सीधे पूछने पर सीधा जवाब",
        },
        { text: "ठीक है। तो बस यह बताइए कि डिलीवरी में कितना समय लगता है।" },
        {
          text: "यह ऑर्डर के आकार पर निर्भर करता है। ज़्यादातर के लिए तीन हफ़्तों के भीतर, और सही तारीख़ रुबन बता देंगे।",
          note: "कोई ख़ामोशी नहीं। बात जारी रहती है और नियंत्रण कॉल करने वाले के पास",
        },
      ],
      before: "कृपया प्रतीक्षा करें। आपकी कॉल हमारे लिए महत्वपूर्ण है।",
      after: "पहले ही पल में ईमानदार जवाब, और लाइन पर बना रहने वाला ग्राहक।",
    },
    handoff: {
      title: "सौंपना",
      situation: "कॉल करने वाला तैयार है, लेकिन शर्तों पर किसी व्यक्ति से बात करना चाहता है।",
      lines: [
        { text: "मैं आगे बढ़ने को तैयार हूँ, लेकिन अनुबंध की शर्तों पर किसी से बात करना चाहता हूँ।" },
        {
          text: "यह बात किसी व्यक्ति से होनी चाहिए, इसलिए मैं अभी आपको रुबन से जोड़ रही हूँ। हमने जो बात की है वह उन्हें पता है, तो आपको दोहराना नहीं पड़ेगा।",
          note: "जानता है कि कहाँ रुकना है",
        },
        {
          text: "रुबन को भेजा गया: बड़ा ऑर्डर, इसी महीने तय करना चाहते हैं, डिलीवरी का समय पहले ही बताया जा चुका, अब अनुबंध की शर्तें चाहिए।",
          note: "सिर्फ़ कॉल नहीं, पूरा सारांश सौंपता है",
        },
      ],
      before: "बिना जानकारी के ट्रांसफ़र। कॉल करने वाला सब कुछ फिर से ऐसे व्यक्ति को समझाता है जिसे कुछ नहीं पता।",
      after: "आपका सेल्स व्यक्ति ऑर्डर का आकार, समयसीमा और सवाल — सब जानकर बात शुरू करता है।",
    },
    "follow-up": {
      title: "वह फ़ॉलो-अप जो सच में होता है",
      situation: "दोपहर में एक ग्राहक ने कहा कि वह मीटिंग में है और पाँच बजे के बाद फ़ोन करने को कहा।",
      lines: [
        {
          text: "नमस्ते, मैं माया हूँ, जैसा कहा था वैसे वापस फ़ोन कर रही हूँ। क्या अभी बात करना ठीक रहेगा?",
          note: "जिस समय कहा था, उसी समय वापस फ़ोन करता है",
        },
        { text: "हाँ, बताइए।" },
        {
          text: "पिछली बार आपने कहा था कि डिलीवरी की तारीख़ें ही यह तय करेंगी। उन पर बात करने के लिए रुबन के पास कल दस बजे समय है। क्या तय कर दूँ?",
          note: "ग्राहक ने जो कहा था, वह याद रखता है",
        },
        { text: "हाँ, कर दीजिए।" },
      ],
      before: "“मैं उन्हें वापस फ़ोन कर लूँगा” — और फिर मंगलवार आ जाता है।",
      after: "जिस फ़ॉलो-अप पर सब सहमत थे, वह किसी के याद रखने पर निर्भर नहीं रहता।",
    },
  },
};
