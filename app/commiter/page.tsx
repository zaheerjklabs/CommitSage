"use client"

import { useState } from "react"
import {
  Calendar,
  Info,
  Loader2,
  GitCommitHorizontal,
  Github,
  KeyRound,
  BookMarked,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { Footer } from "./_sections/footer"
import { toast } from "@/hooks/use-toast"
import { ToastAction } from "@/components/ui/toast"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""]

export default function Commiter() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedDates, setSelectedDates] = useState<Record<string, number> | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [username, setUsername] = useState("")
  const [accessToken, setAccessToken] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [repository, setRepository] = useState("")

  const isLeapYear = (year: number) =>
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0

  const getDaysInYear = (year: number) => (isLeapYear(year) ? 366 : 365)

  const getCurrentDayOfYear = () => {
    const now = new Date()
    const start = new Date(now.getFullYear(), 0, 0)
    const diff =
      now.getTime() -
      start.getTime() +
      (start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000
    return Math.floor(diff / (1000 * 60 * 60 * 24))
  }

  const formatDate = (year: number, dayOfYear: number) => {
    const date = new Date(Date.UTC(year, 0))
    date.setUTCDate(dayOfYear)
    return date.toISOString().split("T")[0]
  }

  const handleDateClick = (dayOfYear: number) => {
    const fullDate = formatDate(selectedYear, dayOfYear)
    setSelectedDates((prev) => {
      const newDates = { ...prev }
      if (fullDate in newDates) {
        if (newDates[fullDate] < 9) {
          newDates[fullDate]++
        } else {
          delete newDates[fullDate]
        }
      } else {
        newDates[fullDate] = 1
      }
      return newDates
    })
  }

  const handleMouseDown = (dayOfYear: number) => {
    setIsDragging(true)
    handleDateClick(dayOfYear)
  }

  const handleMouseEnter = (dayOfYear: number) => {
    if (isDragging) handleDateClick(dayOfYear)
  }

  const handleMouseUp = () => setIsDragging(false)

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear()
    return Array.from({ length: currentYear - 1998 }, (_, i) => currentYear - i)
  }

  const totalCommits = selectedDates
    ? Object.values(selectedDates).reduce((sum, n) => sum + n, 0)
    : 0

  const activeDays = selectedDates ? Object.keys(selectedDates).length : 0

  const handleSubmit = async () => {
    if (!username || !accessToken || !repository) {
      toast({
        title: "Missing fields",
        description: "Please fill in all configuration fields before generating commits.",
      })
      return
    }
    if (!selectedDates || Object.keys(selectedDates).length === 0) {
      toast({
        title: "No dates selected",
        description: "Click or drag on the calendar to select dates for commits.",
      })
      return
    }
    try {
      setIsLoading(true)
      const reqBody = { username, accessToken, repository, days: selectedDates }
      const response = await fetch("/api/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqBody),
      })

      if (response.ok) {
        toast({
          title: "Commits pushed successfully!",
          description:
            "Your contribution graph has been updated. It may take a few minutes to reflect on GitHub.",
          action: (
            <ToastAction altText="View profile">
              <a target="_blank" href={`https://github.com/${username}`}>
                View Profile
              </a>
            </ToastAction>
          ),
        })
      } else {
        const { error } = await response.json()
        toast({ title: "Something went wrong", description: error })
      }
    } catch (error) {
      console.error("An error occurred:", error)
      toast({
        title: "Network error",
        description: "Could not reach the server. Please check your connection.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getDateColor = (count: number) => {
    if (count === 0) return "bg-brand-navy-light"
    if (count === 1) return "bg-cyan-900/60"
    if (count === 2) return "bg-cyan-800/70"
    if (count === 3) return "bg-cyan-700/80"
    if (count === 4) return "bg-cyan-600"
    if (count === 5) return "bg-cyan-500"
    if (count === 6) return "bg-cyan-400"
    if (count === 7) return "bg-violet-500"
    if (count === 8) return "bg-violet-400"
    return "bg-violet-300"
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen flex flex-col">

        {/* ── Top nav bar ── */}
        <nav className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
          <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-brand flex items-center justify-center shadow-glow-cyan">
                <GitCommitHorizontal className="w-4 h-4 text-background" />
              </div>
              <span className="font-semibold text-foreground tracking-tight">
                Commit<span className="text-gradient-brand">Sage</span>
              </span>
            </div>
            <a
              href="https://github.com/zaheerjklabs"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-brand-cyan transition-colors font-mono group"
            >
              <Github className="w-3.5 h-3.5 group-hover:text-brand-cyan transition-colors" />
              <span>zaheerjklabs</span>
            </a>
          </div>
        </nav>

        {/* ── Hero ── */}
        <section className="relative overflow-hidden border-b border-border/40">
          {/* Grid background */}
          <div
            className="absolute inset-0 bg-grid-pattern bg-grid opacity-40"
            style={{ maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)" }}
          />
          <div className="relative max-w-5xl mx-auto px-6 py-14 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-cyan/30 bg-brand-cyan/5 text-xs text-brand-cyan mb-5 font-mono">
              <Sparkles className="w-3 h-3" />
              GitHub Contribution Architect
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">
              <span className="text-gradient-brand">CommitSage</span>
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto text-sm leading-relaxed">
              Craft your GitHub contribution graph with precision. Select dates,
              set commit counts, and push — all in one shot.
            </p>

            {/* How-to video */}
            <div className="mt-8 mx-auto max-w-xl rounded-xl overflow-hidden border border-border/60 shadow-card bg-card/60 backdrop-blur-sm">
              <div className="px-3 pt-3 pb-0 flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                <span className="ml-2 text-[10px] text-muted-foreground font-mono">howto.mp4</span>
              </div>
              <video
                loop
                autoPlay
                muted
                playsInline
                src="/howto.mp4"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* ── Main content ── */}
        <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10 space-y-8 animate-slide-up">

          {/* ── Calendar section ── */}
          <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-card overflow-hidden">
            {/* Card header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-brand-cyan" />
                <h2 className="font-semibold text-sm text-foreground">Contribution Calendar</h2>
                <div className="flex gap-3 ml-4 text-xs text-muted-foreground font-mono">
                  <span>
                    <span className="text-brand-cyan font-medium">{totalCommits}</span> commits
                  </span>
                  <span>
                    <span className="text-brand-violet font-medium">{activeDays}</span> days
                  </span>
                </div>
              </div>
              <Select
                value={selectedYear.toString()}
                onValueChange={(v) => setSelectedYear(parseInt(v))}
              >
                <SelectTrigger className="w-[110px] h-8 text-xs border-border/60 bg-secondary/50 hover:bg-secondary focus:ring-ring">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  {getYearOptions().map((year) => (
                    <SelectItem key={year} value={year.toString()} className="text-xs">
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Heatmap */}
            <div className="overflow-x-auto px-6 py-5">
              <div className="min-w-[760px]">
                <div className="flex">
                  {/* Day labels */}
                  <div className="grid grid-rows-7 gap-[3px] text-[10px] text-muted-foreground pr-2 mt-[22px] font-mono w-7 shrink-0">
                    {dayLabels.map((day, i) => (
                      <div key={i} className="h-[11px] leading-[11px] text-right">{day}</div>
                    ))}
                  </div>

                  <div className="flex-1">
                    {/* Month labels */}
                    <div className="grid gap-[3px] mb-1" style={{ gridTemplateColumns: "repeat(53, minmax(0,1fr))" }}>
                      {months.map((month, index) => (
                        <div
                          key={month}
                          className="text-center text-[10px] text-muted-foreground font-mono"
                          style={{ gridColumn: `${Math.floor(index * 4.42) + 1} / span 4` }}
                        >
                          {month}
                        </div>
                      ))}
                    </div>

                    {/* Cells */}
                    <div
                      className="grid grid-rows-7 gap-[3px]"
                      style={{ gridTemplateColumns: "repeat(53, minmax(0,1fr))" }}
                      onMouseLeave={handleMouseUp}
                    >
                      {(() => {
                        const cells = []
                        const firstDayOfYear = new Date(Date.UTC(selectedYear, 0, 1))
                        const firstDayOffset = firstDayOfYear.getUTCDay()

                        for (let i = 0; i < firstDayOffset; i++) {
                          cells.push(
                            <div
                              key={`empty-${i}`}
                              className="w-[11px] h-[11px] rounded-sm bg-transparent"
                              style={{ gridColumn: 1, gridRow: i + 1 }}
                            />
                          )
                        }

                        for (let dayOfYear = 1; dayOfYear <= getDaysInYear(selectedYear); dayOfYear++) {
                          const date = formatDate(selectedYear, dayOfYear)
                          const currentDate = new Date(date + "T00:00:00.000Z")
                          const dayOfWeek = currentDate.getUTCDay()
                          const weekNumber = Math.floor((dayOfYear + firstDayOffset - 1) / 7)
                          const isCurrentYear = selectedYear === new Date().getUTCFullYear()
                          const isInFuture = isCurrentYear && dayOfYear > getCurrentDayOfYear()
                          const clickCount =
                            selectedDates && date in selectedDates ? selectedDates[date] : 0

                          cells.push(
                            <Tooltip key={dayOfYear}>
                              <TooltipTrigger asChild>
                                <div
                                  className={cn(
                                    "w-[11px] h-[11px] rounded-sm cursor-pointer transition-all duration-100",
                                    getDateColor(clickCount),
                                    isInFuture
                                      ? "opacity-25 cursor-not-allowed"
                                      : "hover:ring-1 hover:ring-brand-cyan/60 hover:scale-110"
                                  )}
                                  style={{ gridColumn: weekNumber + 1, gridRow: dayOfWeek + 1 }}
                                  onMouseDown={() => !isInFuture && handleMouseDown(dayOfYear)}
                                  onMouseEnter={() => !isInFuture && handleMouseEnter(dayOfYear)}
                                  onMouseUp={handleMouseUp}
                                />
                              </TooltipTrigger>
                              <TooltipContent className="bg-card border-border/60 text-xs font-mono">
                                <p className="font-medium">{date}</p>
                                <p className="text-muted-foreground">
                                  {clickCount === 0 ? "No commits" : `${clickCount} commit${clickCount > 1 ? "s" : ""}`}
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          )
                        }

                        return cells
                      })()}
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex items-center justify-end gap-2 mt-4 text-[10px] text-muted-foreground font-mono">
                  <span>Less</span>
                  <div className="flex gap-[3px]">
                    {[0, 2, 4, 6, 8].map((count) => (
                      <div
                        key={count}
                        className={cn("w-[11px] h-[11px] rounded-sm", getDateColor(count))}
                      />
                    ))}
                  </div>
                  <span>More</span>
                </div>
              </div>
            </div>

            {/* Tip */}
            <div className="px-6 pb-4">
              <p className="text-[11px] text-muted-foreground/70 font-mono">
                Click a cell to add a commit · Click again to increase up to 9 · Drag to paint
              </p>
            </div>
          </div>

          {/* ── Configuration section ── */}
          <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-border/50">
              <h2 className="font-semibold text-sm text-foreground flex items-center gap-2.5">
                <KeyRound className="w-4 h-4 text-brand-violet" />
                Configuration
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Your credentials are used only for this request and never stored.
              </p>
            </div>

            <div className="px-6 py-6 space-y-5">
              {/* Username */}
              <div className="space-y-2">
                <Label
                  htmlFor="username"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5"
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub Username
                </Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. zaheer-jk"
                  className="bg-secondary/40 border-border/60 text-foreground placeholder:text-muted-foreground/50 font-mono text-sm focus-visible:ring-brand-cyan/50 focus-visible:border-brand-cyan/50"
                />
              </div>

              {/* Access Token */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="token"
                    className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Access Token
                  </Label>
                  <div className="flex items-center gap-2">
                    <a
                      href="https://github.com/settings/tokens?type=beta"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-brand-cyan hover:text-brand-cyan/80 underline underline-offset-2 transition-colors"
                    >
                      Generate token →
                    </a>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground cursor-help transition-colors" />
                      </TooltipTrigger>
                      <TooltipContent className="bg-card border-border/60 max-w-xs text-xs">
                        <p className="font-medium mb-1.5">How to get a GitHub token:</p>
                        <ol className="list-decimal list-inside space-y-0.5 text-muted-foreground">
                          <li>Go to GitHub → Settings</li>
                          <li>Developer settings → Personal access tokens</li>
                          <li>Generate a new fine-grained token</li>
                          <li>Select your target repository</li>
                          <li>Grant <span className="text-brand-cyan font-mono">Contents: Read & Write</span></li>
                        </ol>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <Input
                  id="token"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  type="password"
                  placeholder="ghp_••••••••••••••••••••"
                  className="bg-secondary/40 border-border/60 text-foreground placeholder:text-muted-foreground/50 font-mono text-sm focus-visible:ring-brand-cyan/50 focus-visible:border-brand-cyan/50"
                />
              </div>

              {/* Repository */}
              <div className="space-y-2">
                <Label
                  htmlFor="repository"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5"
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  Repository Name
                </Label>
                <Input
                  id="repository"
                  value={repository}
                  onChange={(e) => setRepository(e.target.value)}
                  placeholder="e.g. my-commits-repo"
                  className="bg-secondary/40 border-border/60 text-foreground placeholder:text-muted-foreground/50 font-mono text-sm focus-visible:ring-brand-cyan/50 focus-visible:border-brand-cyan/50"
                />
                <p className="text-[11px] text-muted-foreground/60 font-mono">
                  Must exist on your GitHub account before running
                </p>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={cn(
                    "w-full h-11 text-sm font-semibold tracking-wide transition-all duration-200",
                    "bg-gradient-brand text-background shadow-glow-cyan",
                    "hover:opacity-90 hover:shadow-glow-cyan hover:scale-[1.01]",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                  )}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="animate-spin-slow h-4 w-4" />
                      Pushing commits…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <GitCommitHorizontal className="h-4 w-4" />
                      Generate &amp; Push Commits
                    </span>
                  )}
                </Button>

                {/* Stats summary */}
                {totalCommits > 0 && (
                  <p className="mt-2.5 text-center text-[11px] text-muted-foreground font-mono animate-fade-in">
                    Ready to push{" "}
                    <span className="text-brand-cyan font-medium">{totalCommits} commits</span>
                    {" "}across{" "}
                    <span className="text-brand-violet font-medium">{activeDays} days</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </TooltipProvider>
  )
}
