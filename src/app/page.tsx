"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Layers, Share2, Sparkles, Video, Zap, Users, TrendingUp, Play, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./page.module.css";

const FEATURE_TILES: Array<{
  title: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    title: "Adaptive story builds",
    description:
      "Brief once and watch script, shot plan, and transitions evolve together with Gemini agents.",
    icon: Video,
  },
  {
    title: "Asset-aware intelligence",
    description:
      "Reference prior runs, brand kits, and uploads so each cut stays on-color and on-message.",
    icon: Layers,
  },
  {
    title: "Shareable living edits",
    description:
      "Invite collaborators to branch scenes, comment, and approve voiceovers in one place.",
    icon: Share2,
  },
];

const STATS = [
  { value: "10K+", label: "Videos Created" },
  { value: "95%", label: "Time Saved" },
  { value: "4.9/5", label: "User Rating" },
];

const BENEFITS = [
  { icon: Zap, text: "Lightning-fast generation" },
  { icon: Users, text: "Collaborative workspace" },
  { icon: TrendingUp, text: "Professional quality output" },
];

export default function HomePage() {
  const { user } = useAuth();
  const currentYear = new Date().getFullYear();

  const primaryCtaHref = user ? "/my-videos" : "/sign-up";
  const primaryCtaLabel = user ? "Open my workspace" : "Start creating";
  const secondaryCtaHref = user ? "/getting-started" : "/getting-started";
  const secondaryCtaLabel = user ? "Launch a new run" : "See how it works";
  const promptCtaHref = user ? "/getting-started" : "/sign-up";
  const promptCtaLabel = user ? "Generate storyboard" : "Preview the demo";

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-gradient-to-br from-[#04030a] via-[#0a0515] to-[#04030a] text-slate-100">
      {/* Enhanced background effects */}
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(circle_at_top,_rgba(139,92,246,0.15),_transparent_50%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[10%] -z-10 h-[35rem] w-[35rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-600/20 via-fuchsia-500/20 to-pink-500/20 blur-3xl animate-pulse" aria-hidden="true" />
      <div className={`pointer-events-none absolute right-[-15%] top-[40%] -z-10 h-[30rem] w-[30rem] rounded-full bg-gradient-to-l from-cyan-500/15 via-blue-500/15 to-indigo-500/15 blur-3xl animate-pulse ${styles.backgroundEffect1}`} />
      <div className={`pointer-events-none absolute left-[-10%] bottom-[20%] -z-10 h-[28rem] w-[28rem] rounded-full bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-yellow-500/15 blur-3xl animate-pulse ${styles.backgroundEffect2}`} />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 pb-16 pt-10 sm:px-10">
        <header className="flex items-center justify-between gap-6 mb-8">
          <Link href="/" className="group inline-flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-indigo-500 to-sky-500 text-white shadow-xl shadow-purple-900/50 transition-all duration-300 group-hover:scale-110 group-hover:shadow-2xl group-hover:shadow-purple-900/60">
              <Sparkles className="h-6 w-6" />
            </span>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold uppercase tracking-[0.4em] text-slate-400 transition-colors group-hover:text-slate-300">
                Soul
              </span>
              <span className="text-xl font-bold leading-none text-white transition-colors group-hover:text-purple-200">
                Studio
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-white/10 bg-white/5 px-6 text-slate-300 backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-105"
                >
                  <Link href="/getting-started">New project</Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-purple-500/20 bg-purple-500/10 px-6 text-purple-300 backdrop-blur-sm transition-all duration-300 hover:bg-purple-500/20 hover:border-purple-500/30 hover:scale-105"
                >
                  <Link href="/streaming">🚀 Live Streaming</Link>
                </Button>
                <Button
                  asChild
                  className="rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-orange-400 px-7 font-semibold shadow-xl shadow-purple-900/40 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-900/50 hover:scale-105"
                >
                  <Link href="/my-videos">Open workspace</Link>
                </Button>
              </>
            ) : (
              <>
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-white/10 bg-white/5 px-6 text-slate-300 backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-105"
                >
                  <Link href="/sign-in">Sign in</Link>
                </Button>
                <Button
                  asChild
                  className="rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-orange-400 px-7 font-semibold shadow-xl shadow-purple-900/40 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-900/50 hover:scale-105"
                >
                  <Link href="/sign-up">Join the beta</Link>
                </Button>
              </>
            )}
          </div>
        </header>

        <main className="flex flex-1 flex-col justify-center gap-20 py-12">
          {/* Hero Section */}
          <section className="max-w-4xl space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-5 py-2 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-purple-500"></span>
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.35em] text-purple-300">
                Agentic creative suite
              </span>
            </div>
            
            <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl leading-tight">
              Build{" "}
              <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                cinematic stories
              </span>{" "}
              with a calm, modern workspace.
            </h1>
            
            <p className="text-lg text-slate-300 sm:text-xl leading-relaxed max-w-3xl">
              Soul Studio blends Gemini-powered agents with an interface designed for flow. Describe the mood, upload brand references, and watch full edits assemble in minutes.
            </p>

            {/* Benefits */}
            <div className="flex flex-wrap items-center gap-6 pt-4">
              {BENEFITS.map((benefit, idx) => (
                <div key={idx} className="flex items-center gap-2 text-slate-300">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/20">
                    <benefit.icon className="h-4 w-4 text-purple-400" />
                  </div>
                  <span className="text-sm font-medium">{benefit.text}</span>
                </div>
              ))}
            </div>
            
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-500 px-8 text-base font-semibold shadow-2xl shadow-purple-900/40 transition-all duration-300 hover:shadow-3xl hover:shadow-purple-900/50 hover:scale-105"
              >
                <Link href={primaryCtaHref} className="flex items-center gap-2">
                  {primaryCtaLabel}
                  <Play className="h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="rounded-full border border-white/10 bg-white/5 px-7 text-base text-slate-300 backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/20"
              >
                <Link href={secondaryCtaHref} className="flex items-center gap-2">
                  {secondaryCtaLabel}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap items-center gap-8 pt-8 border-t border-white/10">
              {STATS.map((stat, idx) => (
                <div key={idx} className="text-center">
                  <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Demo Section */}
          <section className="grid gap-8 lg:grid-cols-[1.4fr_minmax(0,1fr)]">
            <Card className="border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] text-slate-100 shadow-2xl shadow-purple-950/30 backdrop-blur-xl transition-all duration-300 hover:shadow-3xl hover:shadow-purple-950/40 hover:border-white/20">
              <CardHeader className="space-y-5">
                <Badge className="w-fit rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-purple-300">
                  Prompt canvas
                </Badge>
                <div className="space-y-3">
                  <CardTitle className="text-3xl text-white font-bold">Signal intent once.</CardTitle>
                  <CardDescription className="text-base text-slate-300 leading-relaxed">
                    Route the right Gemini agents for scripting, editing, and delivery with a single brief.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs defaultValue="concept" className="w-full">
                  <TabsList className="flex w-full gap-2 rounded-2xl border border-white/10 bg-black/30 p-1.5 text-sm text-slate-300 backdrop-blur-sm">
                    <TabsTrigger
                      value="concept"
                      className="flex-1 rounded-xl px-4 py-2.5 transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500/50 data-[state=active]:to-sky-500/50 data-[state=active]:text-white data-[state=active]:shadow-lg"
                    >
                      Concept
                    </TabsTrigger>
                    <TabsTrigger
                      value="script"
                      className="flex-1 rounded-xl px-4 py-2.5 transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500/50 data-[state=active]:to-sky-500/50 data-[state=active]:text-white data-[state=active]:shadow-lg"
                    >
                      Script beats
                    </TabsTrigger>
                    <TabsTrigger
                      value="shots"
                      className="flex-1 rounded-xl px-4 py-2.5 transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500/50 data-[state=active]:to-sky-500/50 data-[state=active]:text-white data-[state=active]:shadow-lg"
                    >
                      Shot list
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="concept" className="mt-5">
                    <Textarea
                      defaultValue={`Launch film for our fall sneaker drop.
Lead with kinetic city footage, then shift to close-ups on textures.
End on community moments that feel celebratory, not corporate.`}
                      className="min-h-[180px] resize-none rounded-xl border-white/10 bg-black/40 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-sm focus:border-purple-500/50 transition-all duration-300"
                    />
                  </TabsContent>
                  <TabsContent value="script" className="mt-5">
                    <Textarea
                      defaultValue={`Scene 1 - Dawn skyline - V.O. "Momentum starts before the city wakes."
Scene 2 - Macro leather + stitching - V.O. "Crafted to move with you." 
Scene 3 - Courtyard dance crew - V.O. "Because rhythm belongs outside the lines."`}
                      className="min-h-[180px] resize-none rounded-xl border-white/10 bg-black/40 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-sm focus:border-purple-500/50 transition-all duration-300"
                    />
                  </TabsContent>
                  <TabsContent value="shots" className="mt-5">
                    <Textarea
                      defaultValue={`1. Drone push through skyline - 24mm - 120fps slow reveal
2. Handheld following runner - 35mm - golden hour lens flare
3. Steadicam wraparound dance crew - 50mm - neon practicals`}
                      className="min-h-[180px] resize-none rounded-xl border-white/10 bg-black/40 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-sm focus:border-purple-500/50 transition-all duration-300"
                    />
                  </TabsContent>
                </Tabs>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                      Duration
                    </Label>
                    <Input
                      defaultValue="60 seconds"
                      className="rounded-xl border-white/10 bg-black/40 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-sm focus:border-purple-500/50 transition-all duration-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                      Aspect
                    </Label>
                    <Input
                      defaultValue="16:9 + 9:16"
                      className="rounded-xl border-white/10 bg-black/40 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-sm focus:border-purple-500/50 transition-all duration-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                      Voice
                    </Label>
                    <Input
                      defaultValue="Warm alto"
                      className="rounded-xl border-white/10 bg-black/40 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-sm focus:border-purple-500/50 transition-all duration-300"
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Soul Studio sequences script, edit, and voice agents automatically once you submit.
                </p>
                <Button
                  asChild
                  className="rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-sky-500 px-7 font-semibold shadow-xl shadow-purple-900/40 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-900/50 hover:scale-105 whitespace-nowrap"
                >
                  <Link href={promptCtaHref}>{promptCtaLabel}</Link>
                </Button>
              </CardFooter>
            </Card>

            <div className="flex flex-col gap-5">
              {FEATURE_TILES.map((feature, idx) => (
                <Card 
                  key={feature.title} 
                  className="border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] text-left backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:shadow-xl hover:shadow-purple-900/20 hover:scale-[1.02] group"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <CardContent className="flex items-start gap-4 p-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/20 to-sky-500/20 text-slate-100 transition-all duration-300 group-hover:scale-110 group-hover:from-purple-500/30 group-hover:to-sky-500/30">
                      <feature.icon className="h-6 w-6" />
                    </span>
                    <div className="space-y-2 flex-1">
                      <h3 className="text-base font-bold text-white">{feature.title}</h3>
                      <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </main>

        <footer className="mt-16 border-t border-white/10 pt-8 text-sm text-slate-400">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-purple-400" />
              <span className="text-xs uppercase tracking-[0.35em] text-slate-500">
                Calm creativity for ambitious teams
              </span>
            </div>
            <span className="text-xs text-slate-500">© {currentYear} Soul Studio. All rights reserved.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}