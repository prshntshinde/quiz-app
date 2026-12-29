import type { ReactNode } from "react";

export default function Hero({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-12 lg:px-8 lg:py-12">
        <h1 className="max-w-[14ch] text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
          Run a team quiz on the big screen
        </h1>
        {children}
      </div>
    </section>
  );
}
