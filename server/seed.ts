import { randomUUID } from "node:crypto";
import type {
  Call,
  Language,
  Outcome,
  TranscriptLine,
} from "../shared/types";

const FIRST_NAMES = [
  "Asha",
  "Ravi",
  "Meera",
  "Imran",
  "Priya",
  "Arjun",
  "Neha",
  "Vikram",
  "Kavita",
  "Rohit",
];

const LAST_NAMES = [
  "Sharma",
  "Patel",
  "Khan",
  "Nair",
  "Gupta",
  "Joshi",
  "Reddy",
  "Das",
];

const SERVICES = [
  "General checkup",
  "Dental cleaning",
  "Pediatric visit",
  "Blood test",
  "Follow-up",
];

const DOCTORS = ["Dr. Mehta", "Dr. Iyer", "Dr. Khan", "Dr. Rao"];

const LANGUAGES: Language[] = ["english", "hindi", "marathi"];
const OUTCOMES: Outcome[] = ["booked", "answered", "handed_off", "missed"];

const TRANSCRIPTS: Record<
  Language,
  Record<Exclude<Outcome, "missed">, TranscriptLine[]>
> = {
  english: {
    answered: [
      { speaker: "agent", text: "Hello, this is the clinic assistant. How can I help?" },
      { speaker: "caller", text: "What time do you open tomorrow?" },
      { speaker: "agent", text: "We are open from 9 AM to 6 PM." },
    ],
    booked: [
      { speaker: "agent", text: "Hello, this is the clinic assistant. How can I help?" },
      { speaker: "caller", text: "I want to book a checkup." },
      { speaker: "agent", text: "Your appointment is booked. We will see you then." },
    ],
    handed_off: [
      { speaker: "agent", text: "Hello, this is the clinic assistant. How can I help?" },
      { speaker: "caller", text: "I need to talk about a prescription change." },
      { speaker: "agent", text: "I will transfer you to a staff member." },
    ],
  },
  hindi: {
    answered: [
      { speaker: "agent", text: "नमस्ते, यह क्लिनिक सहायक है। मैं कैसे मदद करूँ?" },
      { speaker: "caller", text: "कल क्लिनिक कितने बजे खुलता है?" },
      { speaker: "agent", text: "हम सुबह 9 बजे से शाम 6 बजे तक खुले हैं।" },
    ],
    booked: [
      { speaker: "agent", text: "नमस्ते, यह क्लिनिक सहायक है। मैं कैसे मदद करूँ?" },
      { speaker: "caller", text: "मुझे अपॉइंटमेंट बुक करनी है।" },
      { speaker: "agent", text: "आपकी बुकिंग हो गई है।" },
    ],
    handed_off: [
      { speaker: "agent", text: "नमस्ते, यह क्लिनिक सहायक है। मैं कैसे मदद करूँ?" },
      { speaker: "caller", text: "मुझे दवाई बदलने के बारे में बात करनी है।" },
      { speaker: "agent", text: "मैं आपको स्टाफ से जोड़ रही हूँ।" },
    ],
  },
  marathi: {
    answered: [
      { speaker: "agent", text: "नमस्कार, हे क्लिनिक सहाय्यक आहे. मी कशी मदत करू?" },
      { speaker: "caller", text: "उद्या क्लिनिक किती वाजता उघडते?" },
      { speaker: "agent", text: "आम्ही सकाळी ९ ते संध्याकाळी ६ पर्यंत उघडे असतो." },
    ],
    booked: [
      { speaker: "agent", text: "नमस्कार, हे क्लिनिक सहाय्यक आहे. मी कशी मदत करू?" },
      { speaker: "caller", text: "मला भेट बुक करायची आहे." },
      { speaker: "agent", text: "तुमची बुकिंग झाली आहे." },
    ],
    handed_off: [
      { speaker: "agent", text: "नमस्कार, हे क्लिनिक सहाय्यक आहे. मी कशी मदत करू?" },
      { speaker: "caller", text: "मला औषधाबद्दल बोलायचे आहे." },
      { speaker: "agent", text: "मी तुम्हाला स्टाफकडे जोडते." },
    ],
  },
};

function transcriptFor(language: Language, outcome: Outcome): TranscriptLine[] {
  if (outcome === "missed") {
    return [];
  }
  return TRANSCRIPTS[language][outcome];
}

export function seedCalls(now = new Date()): Call[] {
  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  const calls: Call[] = [];

  for (let i = 0; i < 65; i += 1) {
    const language = LANGUAGES[i % LANGUAGES.length];
    const outcome = OUTCOMES[i % OUTCOMES.length];
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[i % LAST_NAMES.length];
    const callerName = `${first} ${last}`;
    const startMs = now.getTime() - ((i + 1) / 65) * fourteenDaysMs;
    const startTime = new Date(startMs).toISOString();
    const durationSec = outcome === "missed" ? 0 : 40 + ((i * 13) % 480);

    const call: Call = {
      id: randomUUID(),
      callerName,
      callerNumber: `+91 555 ${String(i + 1).padStart(5, "0")}`,
      startTime,
      durationSec,
      language,
      outcome,
      transcript: transcriptFor(language, outcome),
    };

    if (outcome === "booked") {
      call.booking = {
        patientName: callerName,
        service: SERVICES[i % SERVICES.length],
        doctorName: DOCTORS[i % DOCTORS.length],
        appointmentTime: new Date(startMs + 2 * 24 * 60 * 60 * 1000).toISOString(),
      };
    }

    calls.push(call);
  }

  return calls;
}
