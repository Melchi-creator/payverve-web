import type { Metadata } from "next";
import Link from "next/link";
import { Fill, LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Terms of Service" };

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms are an agreement between you, the business that opens a PayVerve Business account (&quot;you&quot;),
          and <Fill>company legal name</Fill>, a company registered in Nigeria with RC number <Fill>RC number</Fill> and its
          registered office at <Fill>registered address</Fill> (&quot;PayVerve&quot;, &quot;we&quot;, &quot;us&quot;).
        </p>
        <p>
          They cover the PayVerve Business dashboard, the PayVerve API, hosted checkout and webhooks (together, the
          &quot;Services&quot;). By creating an account or using the Services you accept these terms and our{" "}
          <Link href="/privacy">Privacy Policy</Link>. If you do not agree, do not use the Services.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <>
        <p>To open an account you must:</p>
        <ul>
          <li>be at least 18 years old and authorised to act for the business you register;</li>
          <li>give true, current and complete information, and keep it up to date;</li>
          <li>operate a lawful business in a country where we offer the Services.</li>
        </ul>
        <p>
          You are responsible for everything done with your account. Keep your password, transaction PIN and secret API
          key confidential, and tell us at once at <a href="mailto:help@payverve.com">help@payverve.com</a> if you think
          any of them has been exposed. You can roll a leaked secret key from the dashboard at any time.
        </p>
      </>
    ),
  },
  {
    id: "verification",
    title: "Identity verification",
    body: (
      <>
        <p>
          Nigerian law and Central Bank of Nigeria (CBN) rules require us to know who we do business with. Before you can
          receive payments we will ask for the account owner&apos;s BVN, NIN and address, and we may ask for further
          documents about you or your business, such as <Fill>CAC certificate, proof of address, director details</Fill>.
        </p>
        <p>
          We, our partner bank and identity verification providers check this information. We may refuse to open an
          account, limit it, or ask for more information if we cannot verify it.
        </p>
      </>
    ),
  },
  {
    id: "services",
    title: "What the Services do",
    body: (
      <>
        <p>
          The Services let your customers pay you by bank transfer. You create a charge through the API or dashboard, your
          customer transfers the amount to the account number shown at checkout, and once the payment is confirmed it is
          credited to your PayVerve wallet and reported to you by webhook and in the dashboard.
        </p>
        <p>
          PayVerve is not a bank. Accounts and transfers are provided with <Fill>partner bank name(s)</Fill>, licensed by
          the CBN. <Fill>State PayVerve&apos;s own licence or registration, if any</Fill>.
        </p>
      </>
    ),
  },
  {
    id: "fees",
    title: "Fees",
    body: (
      <>
        <p>
          You agree to pay the fees in our pricing at <Fill>pricing page link or fee schedule</Fill>. Unless agreed
          otherwise, fees are deducted from each payment before it is credited to your wallet.
        </p>
        <p>
          We will give you at least <Fill>30</Fill> days&apos; notice of any increase in fees by email or in the
          dashboard.
        </p>
      </>
    ),
  },
  {
    id: "settlement",
    title: "Payments, settlement and refunds",
    body: (
      <>
        <ul>
          <li>
            A payment is credited only after it is confirmed. A charge marked paid in the dashboard or by{" "}
            <code>GET /charges/&#123;reference&#125;</code> is the record you should rely on, not a customer reaching your
            callback page.
          </li>
          <li>
            We may hold, reverse or recover a credit that was made in error, is fraudulent, or that we are required by
            law, a court or our partner bank to return.
          </li>
          <li>
            Refunds to your customers are your responsibility. <Fill>Describe how refunds are made, if PayVerve offers
            them</Fill>.
          </li>
          <li>
            You must handle complaints from your own customers about your goods or services. Tell us about any payment you
            believe is wrong within <Fill>number</Fill> days.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "api",
    title: "API keys and integration",
    body: (
      <>
        <ul>
          <li>Use your secret key only on your own servers. Never put it in a website, mobile app or public code.</li>
          <li>Check the signature on every webhook before acting on it, as described in the dashboard guide.</li>
          <li>Do not overload, probe or try to get around the security of the Services.</li>
          <li>
            We may change the API. We will give you reasonable notice of changes that would break a working integration,
            except where a change is needed urgently for security or legal reasons.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "prohibited",
    title: "Prohibited businesses and uses",
    body: (
      <>
        <p>You may not use the Services for anything illegal, or for:</p>
        <ul>
          <li>money laundering, terrorist financing, fraud, Ponzi or pyramid schemes;</li>
          <li>goods or services that infringe someone else&apos;s rights, or that are counterfeit or stolen;</li>
          <li>weapons, illegal drugs, or other goods whose sale is restricted, without the required licence;</li>
          <li>gambling or betting without a valid Nigerian licence;</li>
          <li><Fill>other categories PayVerve&apos;s compliance team or partner bank does not accept</Fill>.</li>
        </ul>
      </>
    ),
  },
  {
    id: "suspension",
    title: "Suspension and closing your account",
    body: (
      <>
        <p>
          We may suspend or limit your account, or hold funds, where we reasonably suspect a breach of these terms, fraud or
          other illegal activity, or where the law, a regulator or our partner bank requires it. Where we are allowed to, we
          will tell you why.
        </p>
        <p>
          You can close your account by contacting <a href="mailto:help@payverve.com">help@payverve.com</a>. We will pay
          out your available balance after any amounts you owe us and any funds we are required to hold.
        </p>
      </>
    ),
  },
  {
    id: "data",
    title: "Data protection",
    body: (
      <p>
        Our <Link href="/privacy">Privacy Policy</Link> explains how we handle personal data. Where you send us personal
        data about your own customers, you must have a lawful basis for doing so under the Nigeria Data Protection Act
        2023 and give them any notice it requires.
      </p>
    ),
  },
  {
    id: "ip",
    title: "Our intellectual property",
    body: (
      <p>
        The Services, the PayVerve name and logo, and our documentation belong to PayVerve. We give you a limited,
        non-transferable right to use them to accept payments while your account is open. You may not copy, resell or
        reverse engineer the Services.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Liability",
    body: (
      <>
        <p>
          We provide the Services with reasonable care and skill, but we do not promise they will always be available or
          free of errors. Nothing in these terms limits liability that cannot be limited by law.
        </p>
        <p>
          Otherwise, we are not liable for indirect or consequential losses, or for loss of profit, business or goodwill,
          and our total liability to you in any 12 months is limited to <Fill>cap, e.g. the fees you paid us in that
          period</Fill>.
        </p>
        <p>
          You agree to cover our losses arising from your breach of these terms, your products or services, or your use of
          the Services in breach of the law.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms. We will tell you about material changes by email or in the dashboard at least{" "}
        <Fill>30</Fill> days before they take effect. If you keep using the Services after that, you accept the new terms.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law and disputes",
    body: (
      <p>
        These terms are governed by the laws of the Federal Republic of Nigeria. We will first try to resolve any dispute
        with you directly. If we cannot, it will be settled by <Fill>the courts of Lagos State, or arbitration in Lagos
        under the Arbitration and Mediation Act 2023</Fill>.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about these terms: <a href="mailto:help@payverve.com">help@payverve.com</a>,{" "}
        <Fill>postal address</Fill>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated={<Fill>date of publication</Fill>}
      summary={
        <>
          <p className="font-semibold">The short version</p>
          <p className="mt-1">
            Tell us the truth about who you are, keep your keys and PIN secret, only sell lawful goods and services, and
            rely on the dashboard or API, not a customer&apos;s word, to know you&apos;ve been paid. The full terms below
            are what apply.
          </p>
        </>
      }
      sections={sections}
    />
  );
}
