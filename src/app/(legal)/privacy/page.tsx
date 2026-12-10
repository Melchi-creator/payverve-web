import type { Metadata } from "next";
import Link from "next/link";
import { Fill, LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

const cookies = [
  { name: "pv_at", purpose: "Keeps you signed in (short-lived access token)." },
  { name: "pv_rt", purpose: "Renews your sign-in without asking for your password again." },
  { name: "pv_uid", purpose: "Identifies your account to our server while you are signed in." },
  { name: "pv_pending_business", purpose: "Remembers the business name from signup until your business is created." },
];

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <>
        <p>
          <Fill>Company legal name</Fill> (&quot;PayVerve&quot;, &quot;we&quot;) is the data controller for the personal
          data described here. We are registered in Nigeria with RC number <Fill>RC number</Fill>, at{" "}
          <Fill>registered address</Fill>.
        </p>
        <p>
          Our Data Protection Officer can be reached at <Fill>DPO email address</Fill>. This policy explains how we handle
          personal data under the Nigeria Data Protection Act 2023 (NDPA) when you use PayVerve Business.
        </p>
      </>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <ul>
        <li>
          <strong>Account details:</strong> name, username, email address, phone number, date of birth and gender. Your
          password and transaction PIN are stored only as one-way hashes; we cannot read them.
        </li>
        <li>
          <strong>Identity details:</strong> BVN, NIN, address and, where requested, a photo of you, used to verify who you
          are. BVN and NIN are encrypted when stored.
        </li>
        <li>
          <strong>Business details:</strong> business name, webhook address and API key records. Secret keys are stored
          only as hashes.
        </li>
        <li>
          <strong>Payment details:</strong> the charges you create and the payments made to you, including amounts,
          references, times and the bank details that come with a transfer.
        </li>
        <li>
          <strong>Technical details:</strong> IP address, browser and device information, and the sign-in cookies listed
          below.
        </li>
        <li>
          <strong>Messages:</strong> what you send us when you contact support.
        </li>
      </ul>
    ),
  },
  {
    id: "use",
    title: "Why we use it",
    body: (
      <>
        <p>We use personal data only where the NDPA allows it:</p>
        <ul>
          <li>
            <strong>To provide the service you signed up for</strong> (performing our contract with you): opening and
            running your account, processing payments, sending you codes and notices.
          </li>
          <li>
            <strong>To meet our legal duties:</strong> verifying identity, keeping records, and preventing and reporting
            money laundering and fraud, as CBN rules and anti-money-laundering law require.
          </li>
          <li>
            <strong>For our legitimate interests:</strong> keeping the service secure, detecting abuse, and improving how it
            works, where this does not override your rights.
          </li>
          <li>
            <strong>With your consent:</strong> for marketing messages, which you can stop at any time.{" "}
            <Fill>confirm whether PayVerve sends marketing</Fill>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "share",
    title: "Who we share it with",
    body: (
      <>
        <p>We do not sell personal data. We share it only with:</p>
        <ul>
          <li>
            <strong>Our partner bank(s)</strong>, which issue account numbers and move money: <Fill>name(s), e.g.
            BellBank</Fill>.
          </li>
          <li>
            <strong>Identity verification providers</strong>, which check BVN and NIN details: <Fill>name(s)</Fill>.
          </li>
          <li>
            <strong>Service providers</strong> that run parts of our service for us, under contract: email delivery{" "}
            <Fill>e.g. Mailtrap</Fill>, hosting <Fill>e.g. Render, Vercel</Fill>, network security{" "}
            <Fill>e.g. Cloudflare</Fill> and app notifications <Fill>e.g. Firebase</Fill>.
          </li>
          <li>
            <strong>Regulators, law enforcement and courts</strong>, where the law requires it.
          </li>
          <li>
            <strong>A buyer or successor</strong> of PayVerve&apos;s business, under the same protections.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "transfers",
    title: "Transfers outside Nigeria",
    body: (
      <p>
        Some of our service providers store data outside Nigeria. Where they do, we rely on the safeguards the NDPA
        permits, such as <Fill>adequacy decisions or contractual clauses; confirm where data is stored</Fill>.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <p>
        We keep account, identity and payment records for as long as your account is open and for at least{" "}
        <Fill>5</Fill> years after it closes, as anti-money-laundering rules require. We keep other data only as long as
        we need it for the purposes above, then delete or anonymise it. <Fill>confirm retention periods</Fill>
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <ul>
        <li>All traffic to PayVerve uses HTTPS.</li>
        <li>BVN and NIN are encrypted when stored; passwords, PINs and secret API keys are stored only as hashes.</li>
        <li>
          Your sign-in tokens are kept in secure cookies that the page&apos;s own scripts cannot read, which protects them
          from theft through malicious scripts.
        </li>
        <li>Password reset codes expire after 15 minutes and are cancelled after repeated wrong attempts.</li>
        <li><Fill>describe who inside PayVerve can access personal data, and how that is controlled</Fill></li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>
          PayVerve Business uses only the cookies it needs to keep you signed in. We do not use advertising or tracking
          cookies.
        </p>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Cookie</th>
                <th className="px-4 py-2.5 font-semibold">What it does</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {cookies.map((c) => (
                <tr key={c.name}>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px]">{c.name}</td>
                  <td className="px-4 py-2.5">{c.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the NDPA you can ask us to:</p>
        <ul>
          <li>give you a copy of the personal data we hold about you;</li>
          <li>correct data that is wrong or incomplete;</li>
          <li>delete your data, unless the law requires us to keep it;</li>
          <li>stop or limit using it, or object to how we use it;</li>
          <li>send your data to you or another provider in a common format;</li>
          <li>withdraw consent you gave, without affecting what we did before.</li>
        </ul>
        <p>
          Email <Fill>DPO email address</Fill> to use these rights. We will reply within the time the NDPA allows. If you
          are unhappy with our answer, you can complain to the Nigeria Data Protection Commission.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>PayVerve Business is for people aged 18 and over. We do not knowingly collect data about children.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We will post any update here and change the date at the top. If a change materially affects how we use your data,
        we will tell you by email or in the dashboard before it takes effect. See also our{" "}
        <Link href="/terms">Terms of Service</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={<Fill>date of publication</Fill>}
      summary={
        <>
          <p className="font-semibold">The short version</p>
          <p className="mt-1">
            We collect what we need to verify who you are and move your money, we protect it (BVN and NIN are encrypted,
            passwords and keys are hashed), we never sell it, and you can ask to see, correct or delete it.
          </p>
        </>
      }
      sections={sections}
    />
  );
}
