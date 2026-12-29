import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TextPage } from "@/components/raster/TextPage";
import { ContactBlock } from "@/components/raster/ContactBlock";

/**
 * LEGAL REVIEW: these pages describe in plain words what the code does (checked 2026-12-30).
 * They are not legal advice and need a lawyer's check against POPIA and PAIA before launch.
 */
const OFFICER = "privacy@edge-swiss.co.za";
const mail = <a href={`mailto:${OFFICER}`}>{OFFICER}</a>;

const DOCS: Record<string, { title: string; lead: string; body: ReactNode }> = {
  privacy: {
    title: "Privacy",
    lead: "What we keep about you, why we keep it, and how to have it changed or removed.",
    body: (
      <>
        <h2>What we keep</h2>
        <ul>
          <li>Your email address, so that you can sign in. If you use Google to sign in, we get your name and email address from Google.</li>
          <li>Your first and last name, if you add them to your account.</li>
          <li>When you confirmed that you are 18 or older and accepted the rules.</li>
          <li>Your orders, tickets and picks, your points, and your practice and daily results.</li>
          <li>Your choice about news emails, and your device&rsquo;s notification address if you turn notifications on.</li>
          <li>If you win: what we need to check your South African ID and phone number, and to hand over the prize.</li>
        </ul>
        <h2>Why we keep it</h2>
        <p>To run your account and your entries, to take payment, to judge the competition, to hand over prizes, and to send you the messages you asked for. We do not sell your information.</p>
        <h2>What other people see</h2>
        <p>A published result shows ticket numbers and distances. A winner&rsquo;s first name, last initial and town are shown only if the winner agrees. The daily leaderboard and activity messages show a first name and an initial at most.</p>
        <h2>Who helps us run the site</h2>
        <p>Supabase keeps our database and sign-in. Vercel hosts the website. Payments go through a payment company, and we never see or keep your full card number. These companies may process information outside South Africa.</p>
        <h2>Your rights</h2>
        <p>Under the Protection of Personal Information Act (POPIA) you can ask what we hold about you, ask us to correct or delete it, and object to how we use it. Email our Information Officer at {mail}. We may need to keep some records, such as entries and payments, where the law requires it.</p>
        <p>If you are not happy with our answer, you can complain to the Information Regulator of South Africa.</p>
        <h2>Cookies</h2>
        <p>See <Link href="/legal/cookies">what we save on your device</Link>.</p>
      </>
    ),
  },
  cookies: {
    title: "Cookies",
    lead: "The site saves a few small things on your device so that it works. There are no advertising or tracking cookies.",
    body: (
      <>
        <h2>To keep you signed in</h2>
        <p>Your sign-in is saved on your device until you sign out.</p>
        <h2>To keep your place</h2>
        <p>Your basket and the picks you have placed are saved on your device until you pay or remove them.</p>
        <h2>If a friend invited you</h2>
        <p>We save the invite code in a cookie for up to 30 days, so that your friend gets their points.</p>
        <h2>To remember your choices</h2>
        <p>Whether sound is on, whether you hid the activity messages, and whether you have already seen a prompt or a result.</p>
        <h2>How to clear them</h2>
        <p>Clear the data for this website in your browser&rsquo;s settings. You will be signed out and your basket will be emptied.</p>
      </>
    ),
  },
  paia: {
    title: "Access to information",
    lead: "How to ask us for a record under the Promotion of Access to Information Act (PAIA).",
    body: (
      <>
        <h2>How to ask</h2>
        <p>Email our Information Officer at {mail}. Say which record you want, why you need it, and how we can reach you. If you are asking for someone else, include proof that you may.</p>
        <h2>What we hold</h2>
        <ul>
          <li>Member accounts, orders, tickets and picks.</li>
          <li>Competition records: match photos, judges&rsquo; marks, results and the entry ledger.</li>
          <li>Company and financial records.</li>
        </ul>
        <h2>What happens next</h2>
        <p>We will answer in writing. We may have to refuse a request, or part of one, where the Act says so, for example to protect another person&rsquo;s privacy.</p>
        <p>To see or correct your own information, start with the <Link href="/legal/privacy">privacy page</Link>.</p>
      </>
    ),
  },
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DOCS).map((doc) => ({ doc }));

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params, d = DOCS[doc];
  return d ? { title: d.title, description: d.lead, alternates: { canonical: `/legal/${doc}` } } : {};
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const d = DOCS[(await params).doc];
  if (!d) notFound();
  return (
    <TextPage label="Legal" title={d.title} lead={d.lead}>
      {d.body}
      <h2>Contact</h2>
      <ContactBlock />
      <p>Last updated 30 December 2026.</p>
    </TextPage>
  );
}
