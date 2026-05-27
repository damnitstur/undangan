import Link from "next/link";
import { Heart, Shield, Sparkles, UserCheck } from "lucide-react";
import staticText from "@/data/static-content.json";

export default function HomePage() {
  const { home } = staticText;

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-background">
      {/* Header */}
      <header className="w-full px-6 py-6 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2 font-semibold text-foreground text-xl tracking-tight">
          <span>{home.title}</span>
        </div>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium px-5 py-2.5 rounded-full shadow-lg transition-all duration-300 hover:scale-[1.03]"
        >
          <UserCheck className="h-4 w-4" />
          <span>{home.login}</span>
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-4xl mx-auto py-12">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          <Sparkles className="h-3 w-3 animate-spin" style={{ animationDuration: "4s" }} />
          <span>{home.badgeText}</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-6xl font-bold text-foreground tracking-tight leading-none mb-6">
          {home.headingMain}{" "}
          <span className="text-primary">{home.headingAccent}</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          {home.subtitle}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
          <Link
            href="/admin"
            className="flex-1 inline-flex items-center justify-center bg-primary hover:bg-primary/90 text-primary-foreground text-base font-semibold px-6 py-3.5 rounded-2xl shadow-md transition-all duration-300"
          >
            {home.adminLoginBtn}
          </Link>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-20">
          {home.features.map((feature: any, idx: number) => {
            const iconMap = [Sparkles, Heart, Shield];
            const Icon = iconMap[idx] || Sparkles;
            return (
              <div
                key={feature.title}
                className="p-6 bg-card border border-border rounded-2xl text-left shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 py-6 text-center text-xs text-muted-foreground border-t border-border">
        &copy; {new Date().getFullYear()} {home.footer}
      </footer>
    </div>
  );
}
