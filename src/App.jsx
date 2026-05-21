import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Scale,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { useMemo, useState } from "react";

const samples = [
  {
    label: "Personal Injury Intake",
    category: "personal injury",
    notes:
      "Caller: Maria L. Rear-ended at a red light on April 18 near I-35 frontage road. Neck and shoulder pain, went to urgent care next morning. Other driver admitted fault but insurance adjuster is already calling. Client has photos, police report number maybe APD-44817, missed 3 shifts at restaurant. No prior injuries mentioned. Wants to know if she should sign medical release."
  },
  {
    label: "Immigration Intake",
    category: "immigration",
    notes:
      "New consult for Rahul S. Employer changed ownership and H-1B transfer was filed late. I-94 expires in 38 days. Spouse on H-4, child in school. Has prior approval notices, latest paystubs, passport expiring next year. Concerned about travel to India in July. No denial history. Needs help understanding options quickly."
  },
  {
    label: "Employment Dispute Intake",
    category: "employment",
    notes:
      "Potential client: Tasha B. Says manager cut hours after she reported unpaid overtime and unsafe kitchen conditions. Texts from supervisor, schedules, pay stubs available. Terminated last Friday for 'attitude.' Worked there 14 months. Company has around 60 employees. She wants unpaid wages and possibly retaliation claim. Deadline? She has not filed with labor board."
  }
];

const defaultNotes =
  "Client left a rushed voicemail. They have documents but are not sure which ones matter. There may be a deadline soon, and opposing party has already contacted them. Client wants guidance on next steps and whether the firm can help.";

const riskStyles = {
  Low: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Medium: "border-amber-200 bg-amber-50 text-amber-800",
  High: "border-rose-200 bg-rose-50 text-rose-800"
};

function inferMatterType(text) {
  const lower = text.toLowerCase();
  if (/(injury|accident|rear|crash|insurance|urgent care|medical)/.test(lower)) {
    return "Personal Injury";
  }
  if (/(immigration|h-1b|visa|i-94|passport|approval|travel)/.test(lower)) {
    return "Immigration";
  }
  if (/(employment|overtime|terminated|retaliation|wages|manager|labor)/.test(lower)) {
    return "Employment Dispute";
  }
  return "General Civil Intake";
}

function generatePlan(notes) {
  const matterType = inferMatterType(notes);
  const lower = notes.toLowerCase();
  const hasDeadline =
    /(expires|deadline|terminated|last friday|adjuster|calling|soon|days|filed late)/.test(lower);
  const hasDocuments =
    /(photos|report|paystub|pay stubs|texts|schedules|approval|documents|passport)/.test(lower);
  const hasAdverseContact = /(adjuster|opposing|manager|insurance|employer)/.test(lower);
  const highRisk = /(expires|filed late|terminated|retaliation|medical release|deadline)/.test(lower);
  const risk = highRisk ? "High" : hasDeadline || hasAdverseContact ? "Medium" : "Low";

  const summaryByType = {
    "Personal Injury":
      "Potential personal injury matter involving a recent collision, early medical treatment, insurance contact, and possible lost wages.",
    Immigration:
      "Potential immigration matter involving status timing, employer-side filing issues, family impact, and travel planning questions.",
    "Employment Dispute":
      "Potential employment dispute involving wage concerns, possible retaliation, termination, and supporting workplace records.",
    "General Civil Intake":
      "Potential new matter with incomplete intake details, possible deadline pressure, available documents, and a need for attorney triage."
  };

  const missingByType = {
    "Personal Injury": [
      "Full incident date, location, and police report copy",
      "Insurance carrier, claim number, and all adjuster communications",
      "Medical provider list, diagnoses, and treatment plan",
      "Lost wage documentation and employer contact details"
    ],
    Immigration: [
      "Current status documents, I-94, visa stamp, and all approval notices",
      "Receipt notices and filing dates for the transfer or extension",
      "Employer ownership-change details and role continuity facts",
      "Travel dates, family dependent documents, and passport validity"
    ],
    "Employment Dispute": [
      "Employment dates, job title, rate of pay, and weekly schedule history",
      "Termination notice, handbook, and stated reason for separation",
      "Texts, schedules, pay records, and names of witnesses",
      "Any agency filings, complaint dates, or prior HR reports"
    ],
    "General Civil Intake": [
      "Client contact details and preferred communication method",
      "Exact dates for the key events and any known deadlines",
      "Names and contact details for opposing parties",
      "Relevant documents, messages, contracts, notices, or photos"
    ]
  };

  const nextStepsByType = {
    "Personal Injury": [
      "Run conflict check and open consult record",
      "Request police report, photographs, medical records, and wage loss proof",
      "Tell client not to sign broad releases before attorney review",
      "Schedule attorney consult within 24 hours if treatment or insurer pressure is active"
    ],
    Immigration: [
      "Run conflict check and collect immigration document packet",
      "Calendar I-94, filing, and travel-related deadlines",
      "Prepare status-maintenance timeline for attorney review",
      "Schedule expedited attorney consult because status timing may be sensitive"
    ],
    "Employment Dispute": [
      "Run conflict check and preserve all messages, schedules, and pay records",
      "Build event timeline from complaint through termination",
      "Screen for wage, retaliation, and agency-filing deadlines",
      "Schedule attorney consult and prepare damages worksheet"
    ],
    "General Civil Intake": [
      "Run conflict check and complete contact profile",
      "Collect documents and build a dated event timeline",
      "Identify deadlines and parties before consult",
      "Route to intake attorney for practice-area classification"
    ]
  };

  const attorneyReviewNeeded = risk !== "Low" || hasDeadline || hasAdverseContact;
  const confidence = Math.min(
    96,
    68 + (matterType !== "General Civil Intake" ? 12 : 0) + (hasDocuments ? 8 : 0) + (hasDeadline ? 6 : 0)
  );

  return {
    matterType,
    caseSummary: summaryByType[matterType],
    missingInfo: missingByType[matterType],
    nextSteps: nextStepsByType[matterType],
    email: `Subject: Follow-up items for your ${matterType.toLowerCase()} consultation

Hello,

Thank you for contacting the firm. To help our attorney review your matter efficiently, please send any documents you have related to the events described in your intake notes, including dates, messages, notices, records, photos, and contact information for the other parties involved.

Please avoid signing releases, making formal statements, or deleting messages until an attorney has reviewed the situation. We will use your documents to prepare a timeline and identify any urgent deadlines before your consultation.

Best,
Intake Team`,
    flags: [
      hasDeadline ? "Possible deadline or status timing issue" : "No explicit deadline found",
      hasAdverseContact ? "Other party or insurer may already be communicating" : "No opposing-party contact found",
      hasDocuments ? "Client appears to have useful supporting documents" : "Document availability is unclear"
    ],
    attorneyReviewNeeded,
    confidence,
    risk
  };
}

function Section({ icon: Icon, title, children }) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf4e6] text-[#416a36]">
          <Icon size={18} aria-hidden="true" />
        </span>
        <h2 className="text-base font-semibold text-[#172033]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function App() {
  const [notes, setNotes] = useState(defaultNotes);
  const [plan, setPlan] = useState(() => generatePlan(defaultNotes));
  const [copied, setCopied] = useState(false);
  const checklistText = useMemo(
    () => (plan ? plan.missingInfo.map((item) => `- ${item}`).join("\n") : ""),
    [plan]
  );

  const handleGenerate = () => {
    setPlan(generatePlan(notes.trim() || defaultNotes));
    setCopied(false);
  };

  const copyEmail = async () => {
    if (!plan) return;
    await navigator.clipboard.writeText(plan.email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const exportChecklist = () => {
    if (!plan) return;
    const blob = new Blob([`Missing Information Checklist\n\n${checklistText}\n`], {
      type: "text/plain;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "legal-intake-checklist.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#f5f7f2] text-[#172033]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-stone-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#cfd9c4] bg-white px-3 py-1 text-sm font-medium text-[#416a36]">
              <Scale size={16} aria-hidden="true" />
              Glade.ai job application demo
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#172033] sm:text-4xl">
              Legal Intake to Workflow Plan
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">
              Turn messy client notes into an organized case summary, checklist, workflow steps, and follow-up email.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white px-4 py-3 shadow-sm">
            <ShieldCheck className="text-[#416a36]" size={22} aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">Local AI simulation</p>
              <p className="text-xs text-stone-500">No backend or API calls</p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Messy Intake Notes</h2>
                <p className="mt-1 text-sm text-stone-500">Paste call notes, voicemail fragments, or consult details.</p>
              </div>
              <FileText className="shrink-0 text-[#6f5f36]" size={24} aria-hidden="true" />
            </div>

            <div className="mb-4 grid gap-2 sm:grid-cols-3">
              {samples.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setNotes(sample.notes);
                    setPlan(generatePlan(sample.notes));
                    setCopied(false);
                  }}
                  className="min-h-14 rounded-lg border border-stone-200 bg-[#faf8f1] px-3 py-2 text-left text-sm font-medium text-[#3d3422] transition hover:border-[#9a7b2f] hover:bg-[#f4edda] focus:outline-none focus:ring-2 focus:ring-[#8fbd73]"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="min-h-72 w-full resize-y rounded-lg border border-stone-300 bg-[#fffefa] p-4 text-sm leading-6 text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#6f9e53] focus:ring-4 focus:ring-[#dbeed1]"
              placeholder="Paste intake notes here..."
            />

            <button
              type="button"
              onClick={handleGenerate}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#24413c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1b332f] focus:outline-none focus:ring-4 focus:ring-[#c4d9ce] sm:w-auto"
            >
              <Sparkles size={18} aria-hidden="true" />
              Generate Workflow Plan
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </section>

          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-stone-500">Detected Matter</p>
                  <h2 className="mt-1 text-2xl font-semibold">{plan.matterType}</h2>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:w-auto">
                  <div className={`rounded-lg border px-3 py-2 text-center text-sm font-semibold ${riskStyles[plan.risk]}`}>
                    {plan.risk} Risk
                  </div>
                  <div className="rounded-lg border border-stone-200 bg-[#f8faf7] px-3 py-2 text-center text-sm font-semibold">
                    Review: {plan.attorneyReviewNeeded ? "Yes" : "No"}
                  </div>
                  <div className="rounded-lg border border-stone-200 bg-[#f8faf7] px-3 py-2 text-center text-sm font-semibold">
                    {plan.confidence}% Confidence
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <Section icon={BriefcaseBusiness} title="Case Summary">
                <p className="text-sm leading-6 text-stone-700">{plan.caseSummary}</p>
              </Section>

              <Section icon={ClipboardCheck} title="Missing Information Checklist">
                <ul className="space-y-3">
                  {plan.missingInfo.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-6 text-stone-700">
                      <CheckCircle2 className="mt-1 shrink-0 text-[#5f8d46]" size={17} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={exportChecklist}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 focus:outline-none focus:ring-4 focus:ring-[#dbeed1]"
                >
                  <Download size={16} aria-hidden="true" />
                  Export checklist
                </button>
              </Section>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <Section icon={ArrowRight} title="Suggested Next Steps">
                <ol className="space-y-3">
                  {plan.nextSteps.map((item, index) => (
                    <li key={item} className="flex gap-3 text-sm leading-6 text-stone-700">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#24413c] text-xs font-semibold text-white">
                        {index + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </Section>

              <Section icon={AlertTriangle} title="Risk / Urgency Flags">
                <div className={`mb-4 inline-flex rounded-lg border px-3 py-2 text-sm font-semibold ${riskStyles[plan.risk]}`}>
                  {plan.risk} urgency
                </div>
                <ul className="space-y-3">
                  {plan.flags.map((flag) => (
                    <li key={flag} className="flex gap-3 text-sm leading-6 text-stone-700">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#9a7b2f]" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            </div>

            <Section icon={Copy} title="Draft Client Follow-Up Email">
              <pre className="whitespace-pre-wrap rounded-lg border border-stone-200 bg-[#fbfaf6] p-4 text-sm leading-6 text-stone-700">
                {plan.email}
              </pre>
              <button
                type="button"
                onClick={copyEmail}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#6f5f36] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#594b2a] focus:outline-none focus:ring-4 focus:ring-[#eadfbd]"
              >
                <Copy size={16} aria-hidden="true" />
                {copied ? "Copied" : "Copy follow-up email"}
              </button>
            </Section>
          </div>
        </div>

        <footer className="border-t border-stone-200 py-4 text-center text-sm font-medium text-stone-500">
          Demo only. Attorney review required.
        </footer>
      </div>
    </main>
  );
}

export default App;
