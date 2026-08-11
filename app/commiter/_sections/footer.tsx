import { Github, Linkedin, Globe, FlaskConical, Star, GitFork } from "lucide-react"

export const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-auto relative overflow-hidden">
      {/* Top glow divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/40 to-transparent" />

      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-card/20 to-card/50 backdrop-blur-sm" />

      <div className="relative max-w-5xl mx-auto px-6 py-8">

        {/* Main footer row */}
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">

          {/* ── Brand block ── */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="flex items-center gap-3">
              {/* Logo mark */}
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-brand shadow-glow-cyan flex items-center justify-center">
                  <FlaskConical className="w-5 h-5 text-background" />
                </div>
                {/* Glow ring */}
                <div className="absolute inset-0 rounded-xl bg-gradient-brand opacity-30 blur-md -z-10" />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-bold text-foreground tracking-tight">
                  Zaheer <span className="text-gradient-brand">JK Labs</span>
                </p>
                <p className="text-[11px] text-muted-foreground font-mono tracking-wide">
                  Building tools that matter
                </p>
              </div>
            </div>

            {/* Built-by line */}
            <p className="text-[11px] text-muted-foreground/70 font-mono">
              Crafted by{" "}
              <a
                href="https://github.com/mdzaheerjk"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-cyan hover:text-brand-cyan/80 underline underline-offset-2 transition-colors"
              >
                @mdzaheerjk
              </a>
            </p>
          </div>

          {/* ── Center: Product info ── */}
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
              <span className="text-[11px] font-mono text-muted-foreground">CommitSage v1.0</span>
            </div>

            {/* GitHub org repo links */}
            <div className="flex items-center gap-3 mt-1">
              <a
                href="https://github.com/zaheerjklabs"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-brand-cyan transition-colors font-mono group"
              >
                <Star className="w-3 h-3 group-hover:text-yellow-400 transition-colors" />
                Star on GitHub
              </a>
              <span className="text-border">·</span>
              <a
                href="https://github.com/zaheerjklabs/commitsage"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-brand-violet transition-colors font-mono group"
              >
                <GitFork className="w-3 h-3 group-hover:text-brand-violet transition-colors" />
                Fork it
              </a>
            </div>

            <p className="text-[10px] text-muted-foreground/50 font-mono mt-1">
              &copy; {currentYear} Zaheer JK Labs · All rights reserved
            </p>
          </div>

          {/* ── Right: Social links ── */}
          <div className="flex flex-col items-center md:items-end gap-3">
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-mono">
              Connect
            </p>
            <div className="flex items-center gap-2">
              {[
                {
                  href: "https://github.com/mdzaheerjk",
                  icon: Github,
                  label: "GitHub (@mdzaheerjk)",
                  color: "hover:text-foreground hover:bg-foreground/10",
                },
                {
                  href: "https://github.com/zaheerjklabs",
                  icon: FlaskConical,
                  label: "Zaheer JK Labs org",
                  color: "hover:text-brand-cyan hover:bg-brand-cyan/10",
                },
                {
                  href: "https://linkedin.com/in/mdzaheerjk",
                  icon: Linkedin,
                  label: "LinkedIn",
                  color: "hover:text-blue-400 hover:bg-blue-400/10",
                },
                {
                  href: "https://mdzaheerjk.github.io",
                  icon: Globe,
                  label: "Website",
                  color: "hover:text-brand-violet hover:bg-brand-violet/10",
                },
              ].map(({ href, icon: Icon, label, color }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={`flex items-center justify-center w-9 h-9 rounded-xl border border-border/40 text-muted-foreground transition-all duration-200 ${color}`}
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="mt-6 pt-4 border-t border-border/30 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[10px] text-muted-foreground/40 font-mono">
            Open source · Use responsibly · Not affiliated with GitHub Inc.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground/40 font-mono">Made with</span>
            <span className="text-red-400/70 text-xs">♥</span>
            <span className="text-[10px] text-muted-foreground/40 font-mono">by</span>
            <a
              href="https://github.com/zaheerjklabs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-mono text-gradient-brand hover:opacity-80 transition-opacity"
            >
              zaheerjklabs
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
