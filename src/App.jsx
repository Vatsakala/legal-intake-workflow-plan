import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  LockKeyhole,
  Scale,
  ShieldCheck
} from "lucide-react";
import React, { useMemo, useState } from "react";

const samples = [
  {
    label: "Auto injury",
    detail: "Insurance call, treatment, lost wages",
    notes:
      "Caller: Maria L. Rear-ended at a red light on April 18 near I-35 frontage road. Neck and shoulder pain, went to urgent care next morning. Other driver admitted fault but insurance adjuster is already calling. Client has photos, police report number maybe APD-44817, missed 3 shifts at restaurant. No prior injuries mentioned. Wants to know if she should sign medical release."
  },
  {
    label: "Immigration status",
    detail: "Filing timing, travel, family impact",
    notes:
      "New consult for Rahul S. Employer changed ownership and H-1B transfer was filed late. I-94 expires in 38 days. Spouse on H-4, child in school. Has prior approval notices, latest paystubs, passport expiring next year. Concerned about travel to India in July. No denial history. Needs help understanding options quickly."
  },
  {
    label: "Workplace dispute",
    detail: "Wages, retaliation, termination",
    notes:
      "Potential client: Tasha B. Says manager cut hours after she reported unpaid overtime and unsafe kitchen conditions. Texts from supervisor, schedules, pay stubs available. Terminated last Friday for 'attitude.' Worked there 14 months. Company has around 60 employees. She wants unpaid wages and possibly retaliation claim. Deadline? She has not filed with labor board."
  }
];

const defaultNotes =
  "Client left a rushed voicemail. They have documents but are not sure which ones matter. There may be a deadline soon, and opposing party has already contacted them. Client wants guidance on next steps and whether the firm can help.";

const notePlaceholder = `Paste raw intake notes here, for example:

Client name, issue, dates, documents mentioned, deadlines, opposing party contact, current concerns, and what the client wants help with.`;

const riskStyles = {
  Low: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    bar: "bg-emerald-500",
    text: "Low"
  },
  Medium: {
    badge: "border-amber-200 bg-amber-50 text-amber-900",
    bar: "bg-amber-500",
    text: "Medium"
  },
  High: {
    badge: "border-rose-200 bg-rose-50 text-rose-800",
    bar: "bg-rose-500",
    text: "High"
  }
};

function inferMatterType(text) {
  const lower = text.toLowerCase();
  if (/(injury|accident|rear|crash|insurance|urgent care|medical|collision)/.test(lower)) {
    return "Personal Injury";
  }
  if (/(immigration|h-1b|visa|i-94|passport|approval|travel|status)/.test(lower)) {
    return "Immigration";
  }
  if (/(employment|overtime|terminated|retaliation|wages|manager|labor|workplace)/.test(lower)) {
    return "Employment Dispute";
  }
  return "General Civil Intake";
}

function generatePlan(rawNotes) {
  const cleanNotes = rawNotes.trim() || defaultNotes;
  const matterType = inferMatterType(cleanNotes);
  const lower = cleanNotes.toLowerCase();
  const hasDeadline = /(expires|deadline|terminated|last friday|adjuster|calling|soon|days|filed late|urgent)/.test(
    lower
  );
  const hasDocuments = /(photos|report|paystub|pay stubs|texts|schedules|approval|documents|passport|records)/.test(
    lower
  );
  const hasAdverseContact = /(adjuster|opposing|manager|insurance|employer|other party|landlord|agency)/.test(lower);
  const highRisk = /(expires|filed late|terminated|retaliation|medical release|deadline|eviction|court date)/.test(
    lower
  );
  const risk = highRisk ? "High" : hasDeadline || hasAdverseContact ? "Medium" : "Low";

  const summaryByType = {
    "Personal Injury":
      "Potential personal injury intake involving incident facts, early medical treatment, insurance pressure, and possible wage loss.",
    Immigration:
      "Potential immigration intake involving status timing, filing history, family impact, and travel-planning questions.",
    "Employment Dispute":
      "Potential employment dispute involving wage concerns, possible retaliation, termination, and workplace records.",
    "General Civil Intake":
      "Potential new civil matter with incomplete facts, possible deadline pressure, document collection needs, and attorney triage required."
  };

  const missingByType = {
    "Personal Injury": [
      "Incident date, location, police report, and party details",
      "Insurance carrier, claim number, and adjuster communications",
      "Medical providers, diagnoses, treatment plan, and bills",
      "Lost wage proof, employer details, and photos or videos"
    ],
    Immigration: [
      "Current status documents, I-94, visa stamp, and approval notices",
      "Receipt notices, filing dates, and employer change details",
      "Dependent family documents and passport expiration dates",
      "Travel timeline and any prior denials, RFEs, or status gaps"
    ],
    "Employment Dispute": [
      "Employment dates, title, pay rate, schedule, and supervisor names",
      "Termination notice, handbook, HR reports, and stated reason",
      "Texts, schedules, pay records, screenshots, and witnesses",
      "Agency filings, complaint dates, and deadline-sensitive facts"
    ],
    "General Civil Intake": [
      "Client contact details and preferred communication method",
      "Timeline of key events with exact dates and locations",
      "Names and contact details for opposing parties or witnesses",
      "Relevant documents, messages, notices, contracts, or photos"
    ]
  };

  const nextStepsByType = {
    "Personal Injury": [
      "Run conflict check and open a consult record",
      "Request incident, medical, insurance, and wage-loss documents",
      "Flag any release, recorded statement, or insurer deadline for attorney review",
      "Schedule consult within 24 hours if treatment or insurer pressure is active"
    ],
    Immigration: [
      "Run conflict check and collect the immigration document packet",
      "Calendar I-94, filing, travel, and dependent-family deadlines",
      "Prepare a status-maintenance timeline for attorney review",
      "Route for expedited consult if current status may expire soon"
    ],
    "Employment Dispute": [
      "Run conflict check and preserve messages, schedules, and pay records",
      "Build an event timeline from complaint through termination",
      "Screen for wage, retaliation, and agency-filing deadlines",
      "Prepare a damages worksheet before attorney consult"
    ],
    "General Civil Intake": [
      "Run conflict check and complete the client contact profile",
      "Convert the notes into a dated event timeline",
      "Collect documents and identify opposing parties",
      "Route to attorney for matter classification and deadline review"
    ]
  };

  const attorneyReviewNeeded = risk !== "Low" || hasDeadline || hasAdverseContact;
  const confidence = Math.min(
    96,
    66 + (matterType !== "General Civil Intake" ? 14 : 0) + (hasDocuments ? 8 : 0) + (hasDeadline ? 6 : 0)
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
      hasDeadline ? "Possible deadline or status timing issue" : "No explicit deadline found in the notes",
      hasAdverseContact ? "Other party, employer, or insurer may already be involved" : "No opposing-party contact found",
      hasDocuments ? "Client appears to have supporting documents" : "Document availability is unclear"
    ],
    attorneyReviewNeeded,
    confidence,
    risk
  };
}

function Metric({ label, value, tone }) {
  return (
    <div className={`rounded-lg border px-4 py-3 ${tone || "border-stone-200 bg-white"}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-[#111827]">{value}</p>
    </div>
  );
}

function ListItem({ children }) {
  return (
    <li className="flex gap-3 text-sm leading-6 text-stone-700">
      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#58784a]" aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}

function App() {
  const [notes, setNotes] = useState(defaultNotes);
  const [activeSample, setActiveSample] = useState("Custom notes");
  const [plan, setPlan] = useState(() => generatePlan(defaultNotes));
  const [copied, setCopied] = useState(false);
  const riskStyle = riskStyles[plan.risk];

  const checklistText = useMemo(
    () => plan.missingInfo.map((item) => `- ${item}`).join("\n"),
    [plan.missingInfo]
  );

  const handleGenerate = () => {
    setPlan(generatePlan(notes));
    setActiveSample("Custom notes");
    setCopied(false);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(plan.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const exportChecklist = () => {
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
    <main className="min-h-screen bg-[#f6f7f4] text-[#111827]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="rounded-lg border border-stone-200 bg-[#fbfaf7] p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#cfd9c4] bg-white px-3 py-1 text-sm font-medium text-[#46663d]">
                <Scale size={15} aria-hidden="true" />
                Glade.ai application demo
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-[#0f172a] sm:text-4xl">
                Legal Intake to Workflow Plan
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">
                A paralegal-facing prototype that turns unstructured client notes into an intake plan ready for attorney review.
              </p>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm lg:w-80">
              <div className="flex gap-3">
                <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-[#46663d]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Workflow prototype</p>
                  <p className="mt-1 text-sm leading-5 text-stone-600">No external API calls, backend, or legal advice.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 border-t border-stone-200 pt-5 md:grid-cols-3">
            {["Paste notes", "Generate intake plan", "Review with attorney"].map((step, index) => (
              <div key={step} className="flex items-center gap-3 rounded-lg bg-white px-4 py-3 ring-1 ring-stone-200">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#24413c] text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <span className="text-sm font-medium text-stone-700">{step}</span>
              </div>
            ))}
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
          <aside className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-[#58784a]">Intake notes</p>
                <h2 className="mt-1 text-xl font-semibold">Start with the messy version</h2>
                <p className="mt-2 text-sm leading-6 text-stone-600">
                  Paste the intake as received. The prototype will organize it into firm-ready next actions.
                </p>
              </div>
              <FileText className="h-5 w-5 shrink-0 text-[#7b6b45]" aria-hidden="true" />
            </div>

            <div className="mt-5 grid gap-3">
              {samples.map((sample) => {
                const selected = activeSample === sample.label;
                return (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setNotes(sample.notes);
                      setPlan(generatePlan(sample.notes));
                      setActiveSample(sample.label);
                      setCopied(false);
                    }}
                    className={`rounded-lg border px-4 py-3 text-left transition focus:outline-none focus:ring-4 focus:ring-[#dbeed1] ${
                      selected
                        ? "border-[#6f9e53] bg-[#f3f8ee]"
                        : "border-stone-200 bg-[#fbfaf7] hover:border-stone-300 hover:bg-white"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-[#111827]">{sample.label}</span>
                    <span className="mt-1 block text-xs leading-5 text-stone-600">{sample.detail}</span>
                  </button>
                );
              })}
            </div>

            <label htmlFor="intake-notes" className="mt-5 block text-sm font-semibold text-stone-800">
              Raw client notes
            </label>
            <textarea
              id="intake-notes"
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                setActiveSample("Custom notes");
              }}
              className="mt-2 min-h-72 w-full resize-y rounded-lg border border-stone-300 bg-[#fffefa] p-4 text-sm leading-6 text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#58784a] focus:ring-4 focus:ring-[#dbeed1]"
              placeholder={notePlaceholder}
            />

            <button
              type="button"
              onClick={handleGenerate}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1f3b37] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#172d2a] focus:outline-none focus:ring-4 focus:ring-[#c4d9ce]"
            >
              Generate intake plan
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </aside>

          <div className="space-y-5">
            <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
              <div className={`mb-5 h-1.5 rounded-full ${riskStyle.bar}`} />
              <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-[#58784a]">Structured intake plan</p>
                  <h2 className="mt-1 text-2xl font-semibold text-[#0f172a]">{plan.matterType}</h2>
                  <p className="mt-3 text-base leading-7 text-stone-700">{plan.caseSummary}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  <Metric label="Risk level" value={riskStyle.text} tone={`border ${riskStyle.badge}`} />
                  <Metric label="Attorney review" value={plan.attorneyReviewNeeded ? "Required" : "Optional"} />
                  <Metric label="Confidence" value={`${plan.confidence}%`} />
                </div>
              </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-2">
              <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <ClipboardCheck className="h-5 w-5 text-[#58784a]" aria-hidden="true" />
                  <h3 className="text-lg font-semibold">Missing information</h3>
                </div>
                <ul className="space-y-3">
                  {plan.missingInfo.map((item) => (
                    <ListItem key={item}>{item}</ListItem>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={exportChecklist}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 focus:outline-none focus:ring-4 focus:ring-[#dbeed1]"
                >
                  <Download size={16} aria-hidden="true" />
                  Export checklist
                </button>
              </div>

              <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <BriefcaseBusiness className="h-5 w-5 text-[#58784a]" aria-hidden="true" />
                  <h3 className="text-lg font-semibold">Suggested next steps</h3>
                </div>
                <ol className="space-y-4">
                  {plan.nextSteps.map((item, index) => (
                    <li key={item} className="flex gap-3 text-sm leading-6 text-stone-700">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f3b37] text-xs font-semibold text-white">
                        {index + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-[0.82fr_1.18fr]">
              <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-[#7b6b45]" aria-hidden="true" />
                  <h3 className="text-lg font-semibold">Risk and urgency</h3>
                </div>
                <div className={`inline-flex rounded-lg border px-3 py-2 text-sm font-semibold ${riskStyle.badge}`}>
                  {plan.risk} priority
                </div>
                <ul className="mt-4 space-y-3">
                  {plan.flags.map((flag) => (
                    <li key={flag} className="flex gap-3 text-sm leading-6 text-stone-700">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#9a7b2f]" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Copy className="h-5 w-5 text-[#58784a]" aria-hidden="true" />
                    <h3 className="text-lg font-semibold">Draft follow-up email</h3>
                  </div>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6f5f36] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#594b2a] focus:outline-none focus:ring-4 focus:ring-[#eadfbd]"
                  >
                    <Copy size={16} aria-hidden="true" />
                    {copied ? "Copied" : "Copy email"}
                  </button>
                </div>
                <pre className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-stone-200 bg-[#fbfaf6] p-4 text-sm leading-6 text-stone-700">
                  {plan.email}
                </pre>
              </div>
            </section>
          </div>
        </section>

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#58784a]">Why this helps law firms</p>
              <h2 className="mt-2 text-2xl font-semibold">Better intake handoffs, without changing the firm’s judgment.</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {[
                "Turns inconsistent notes into repeatable intake artifacts",
                "Surfaces missing facts and urgency before attorney review",
                "Creates a client-ready follow-up draft the team can edit"
              ].map((item) => (
                <div key={item} className="rounded-lg border border-stone-200 bg-[#fbfaf7] p-4 text-sm leading-6 text-stone-700">
                  <ShieldCheck className="mb-3 h-5 w-5 text-[#58784a]" aria-hidden="true" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="border-t border-stone-200 py-5 text-center text-sm font-medium text-stone-500">
          Demo only. Not legal advice. Attorney review required.
        </footer>
      </div>
    </main>
  );
}

export default App;
