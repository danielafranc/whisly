import { DecorOrb } from "@/components/brand/decor-orb";
import { FeatureList } from "@/features/landing/components/feature-list";
import { LandingHeader } from "@/features/landing/components/landing-header";
import { LandingHero } from "@/features/landing/components/landing-hero";

export default function Home() {
  return (
    <>
      <LandingHeader />
      <main className="relative mx-auto w-full max-w-5xl flex-1 overflow-x-clip px-5 pb-[max(40px,env(safe-area-inset-bottom))]">
        <DecorOrb className="top-[420px] -left-10 size-[150px]" />
        <LandingHero />
        <FeatureList />
      </main>
    </>
  );
}
