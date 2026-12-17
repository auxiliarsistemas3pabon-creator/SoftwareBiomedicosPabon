import { HomeHero } from "@/pages/home/HomeHero";
import { HomeProblems } from "@/pages/home/HomeProblems";
import { HomeNumbers } from "@/pages/home/HomeNumbers";
import { HomeModules } from "@/pages/home/HomeModules";
import { HomeCallToAction } from "@/pages/home/HomeCallToAction";

export function HomePage() {
  return (
    <div>
      <HomeHero />
      <HomeProblems />
      <HomeNumbers />
      <HomeModules />
      <HomeCallToAction />
    </div>
  );
}
