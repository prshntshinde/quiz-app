import { Suspense } from "react";
import Hero from "./components/Hero";
import HomeQuizzes from "./components/HomeQuizzes";
import RulesList from "./components/RulesList";

// Quizzes change without a deploy, so never freeze this page at build time.
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main id="main-content">
      <Hero>
        <Suspense fallback={<p className="text-lg text-muted-foreground">Loading quizzes...</p>}>
          <HomeQuizzes />
        </Suspense>
      </Hero>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="rules-heading">
        <h2 id="rules-heading" lang="mr" className="mb-6 text-3xl font-bold leading-snug sm:text-4xl sm:leading-snug">
          प्रश्नमंजुषाचे नियम
        </h2>
        <RulesList />
      </section>
    </main>
  );
}
