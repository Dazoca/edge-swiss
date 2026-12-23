import { Masthead } from "@/components/raster/Masthead";

export const metadata = { title: "Design system", robots: { index: false, follow: false } };
import { Button, TextLink, ArrowButton } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Stat } from "@/components/raster/Stat";
import { Stepper } from "@/components/raster/Stepper";
import { Field, TextInput, SelectInput, Checkbox } from "@/components/raster/Field";
import { Toast } from "@/components/raster/Toast";
import { Leaderboard } from "@/components/raster/Leaderboard";
import { TabBar } from "@/components/raster/TabBar";
import { ScorePanel } from "@/components/raster/ScorePanel";
import { Ticker } from "@/components/raster/Ticker";
import { VerticalType } from "@/components/raster/VerticalType";
import { ImageFrame, PicturePlaceholder } from "@/components/raster/ImageFrame";
import { Countdown } from "@/components/raster/Countdown";
import { Logo } from "@/components/raster/Logo";

const themeBlocks = ["paper", "graphite"] as const;

function ThemePanel({ theme }: { theme: (typeof themeBlocks)[number] }) {
  return (
    <section
      data-theme={theme}
      className="bg-paper px-5 py-12 text-ink md:px-12"
    >
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
        <MetaLabel className="text-ink">{theme === "paper" ? "{01}" : "{02}"}</MetaLabel>
        <MetaLabel>{theme === "paper" ? "Paper" : "Graphite"}</MetaLabel>
      </div>

      <div className="mt-8 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
            Buttons
            <span className="block text-ink-faint">and links</span>
          </h2>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button>Add to cart</Button>
            <Button variant="signal">Enter now</Button>
            <Button variant="ghost">Contact →</Button>
            <Button disabled>Sold out</Button>
            <Button size="sm">Explore →</Button>
            <ArrowButton label="Next prize" direction="→" />
          </div>
          <div className="mt-6">
            <TextLink href="#">View the work →</TextLink>
          </div>
        </div>

        <div>
          <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
            Stats
            <span className="block text-ink-faint">and specs</span>
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-6">
            <Stat label="Tickets sold" value="1,284" tone="signal" size="md" />
            <Stat label="Prize value" value="R300,000" size="md" />
          </div>
          <div className="mt-6">
            <SpecTable
              rows={[
                { label: "Ticket price", value: "R20.00" },
                { label: "Prize value", value: "R300,000" },
                { label: "Cash alternative", value: "R240,000" },
              ]}
            />
          </div>
        </div>

        <div>
          <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
            Fields
            <span className="block text-ink-faint">and steps</span>
          </h2>
          <div className="mt-6 space-y-5">
            <Field label="Full name" id={`name-${theme}`} hint="As it appears on your ID">
              <TextInput id={`name-${theme}`} placeholder="Dario Garcia" />
            </Field>
            <Field label="Email" id={`email-${theme}`} error="Enter a valid email address">
              <TextInput id={`email-${theme}`} aria-invalid="true" defaultValue="not-an-email" />
            </Field>
            <Field label="Province" id={`province-${theme}`}>
              <SelectInput id={`province-${theme}`} defaultValue="GP">
                <option value="GP">Gauteng</option>
                <option value="WC">Western Cape</option>
                <option value="KZN">KwaZulu-Natal</option>
              </SelectInput>
            </Field>
            <Checkbox id={`terms-${theme}`} label="I am 18 or older and I have read the rules" />
          </div>
          <div className="mt-8">
            <Stepper steps={["Follow", "Details", "Share"]} current={1} />
          </div>
        </div>

        <div>
          <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
            Lists
            <span className="block text-ink-faint">and toasts</span>
          </h2>
          <div className="mt-6">
            <Leaderboard
              caption="Monthly referrals"
              ownName="Dario G."
              rows={[
                { rank: 1, name: "Thandi M.", value: "18" },
                { rank: 2, name: "Dario G.", value: "14" },
                { rank: 3, name: "Sipho N.", value: "11" },
              ]}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Toast>Pick locked. Good luck.</Toast>
            <Toast tone="signal">Competition closed.</Toast>
          </div>
          <div className="mt-6 max-w-xs">
            <Countdown to="2026-12-31T18:00:00+02:00" />
          </div>
        </div>

        <div>
          <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
            Images
            <span className="block text-ink-faint">and frames</span>
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <ImageFrame
              alt="Placeholder prize"
              caption="{01} Volkswagen Polo GTI · Prize value R300,000"
            />
            <ImageFrame alt="Placeholder hero" ratio="16 / 9" caption="{02} Campaign drop" />
          </div>
          <div className="mt-6">
            <PicturePlaceholder label="No image" />
          </div>
        </div>
      </div>

      <div className="mt-12">
        <ScorePanel
          prize="Volkswagen Polo GTI"
          price="R20.00"
          tickets={3}
          left={97}
          cap={100}
          timerPct={64}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-on-frame/60">
            Picks
          </p>
          <ul className="mt-2 space-y-1 text-[13px]">
            <li className="flex justify-between">
              <span>N°001 · X 2296 / Y 1063</span>
              <span aria-hidden="true">✕</span>
            </li>
            <li className="flex justify-between">
              <span>N°002 · X 1840 / Y 1201</span>
              <span aria-hidden="true">✕</span>
            </li>
          </ul>
          <div className="mt-4">
            <Button variant="signal" block>
              Checkout · R60.00 →
            </Button>
          </div>
        </ScorePanel>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-[auto_1fr]">
        <div className="h-64">
          <VerticalType>Edge Swiss</VerticalType>
        </div>
        <div>
          <Ticker
            items={[
              "Spot the ball",
              "R300,000 prize",
              "Ticket price R20",
              "Cars · Gold · Tech · Watches",
              "Judged by experts",
            ]}
          />
        </div>
      </div>

      <div className="mt-12 flex items-center gap-4">
        <Logo className="h-12 w-12 text-ink" />
        <span className="font-display text-[28px] font-semibold tracking-[-0.05em]">
          Edge Swiss
        </span>
      </div>

      <div className="mt-12 h-16 md:hidden">
        <TabBar
          items={[
            { label: "Home", href: "/" },
            { label: "Play", href: "/play" },
            { label: "Entries", href: "/account/entries" },
            { label: "Account", href: "/account/profile" },
          ]}
          current="/design"
        />
      </div>
    </section>
  );
}

export default function DesignPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <div data-theme="paper">
        <Masthead />
      </div>
      <main>
        <div className="px-5 py-12 md:px-12">
          <MetaLabel className="text-ink">{"{00} Design system"}</MetaLabel>
          <h1 className="mt-6 font-display text-[72px] font-semibold leading-[0.9] tracking-[-0.04em] md:text-[112px]">
            Raster
            <span className="block text-ink-faint">two themes</span>
          </h1>
          <p className="mt-6 max-w-[62ch] text-[16px] leading-6 text-ink-muted">
            Every component in the Edge Swiss set, rendered on paper and on graphite.
            Tokens come from <code>styles/tokens.css</code>; the map into Tailwind
            lives in <code>src/app/globals.css</code>.
          </p>
        </div>
        {themeBlocks.map((theme) => (
          <ThemePanel key={theme} theme={theme} />
        ))}
      </main>
    </div>
  );
}
