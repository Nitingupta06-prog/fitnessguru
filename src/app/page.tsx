"use client";

import TerminalOverlay from "@/components/TerminalOverlay";
import { Button } from "@/components/ui/button";
import Testimonials from "@/components/Testimonials";
import Statistics from "@/components/Statistics";
import FAQ from "@/components/FAQ";
import CallToAction from "@/components/CallToAction";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const HomePage = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance animations
      gsap.set([titleRef.current, descRef.current, statsRef.current, buttonRef.current], {
        opacity: 0,
        y: 50
      });

      gsap.set(imageRef.current, {
        opacity: 0,
        scale: 0.8,
        rotation: -5
      });

      const tl = gsap.timeline();

      tl.to(titleRef.current, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out"
      })
      .to(descRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out"
      }, "-=0.5")
      .to(statsRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out"
      }, "-=0.4")
      .to(buttonRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out"
      }, "-=0.4")
      .to(imageRef.current, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration: 1.2,
        ease: "power3.out"
      }, "-=0.8");

      // Scroll-triggered animations
      gsap.utils.toArray('.animate-on-scroll').forEach((element: any) => {
        gsap.fromTo(element, {
          opacity: 0,
          y: 100
        }, {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "play none none reverse"
          }
        });
      });

    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={heroRef} className="flex flex-col min-h-screen text-foreground overflow-hidden">
      <section className="relative z-10 py-24 flex-grow">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative">
            {/* CORNER DECARATION */}
            <div className="absolute -top-10 left-0 w-40 h-40 border-l-2 border-t-2" />

            {/* LEFT SIDE CONTENT */}
            <div className="lg:col-span-7 space-y-8 relative">
              <h1 ref={titleRef} className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight hover:scale-105 transition-transform duration-300">
                <div className="mb-2 hover:text-primary transition-colors duration-300">
                  <span className="text-foreground">Transform</span>
                </div>
                <div className="mb-2 hover:text-secondary transition-colors duration-300">
                  <span className="text-primary">Your Body</span>
                </div>
                <div className="mb-2 hover:text-primary transition-colors duration-300">
                  <span className="text-foreground">With Advanced</span>
                </div>
                <div className="hover:text-secondary transition-colors duration-300">
                  <span className="text-foreground">AI </span>
                  <span className="text-primary">Technology</span>
                </div>
              </h1>

              {/* SEPERATOR LINE */}
              <div className="h-px w-full bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

              <p ref={descRef} className="text-xl text-muted-foreground max-w-2xl hover:text-foreground transition-colors duration-300">
                Talk to your personal AI fitness guru and get personalized diet plans and workout routines 
                designed just for you
              </p>

              {/* STATS */}
              <div ref={statsRef} className="flex items-center gap-8 py-6 font-mono">
                <div className="flex flex-col hover:scale-110 transition-transform duration-300 cursor-pointer">
                  <div className="text-3xl font-bold text-primary hover:text-secondary transition-colors duration-300">500+</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors duration-300">ACTIVE USERS</div>
                </div>
                <div className="h-12 w-px bg-gradient-to-b from-transparent via-border to-transparent"></div>
                <div className="flex flex-col hover:scale-110 transition-transform duration-300 cursor-pointer">
                  <div className="text-3xl font-bold text-primary hover:text-secondary transition-colors duration-300">3min</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors duration-300">GENERATION</div>
                </div>
                <div className="h-12 w-px bg-gradient-to-b from-transparent via-border to-transparent"></div>
                <div className="flex flex-col hover:scale-110 transition-transform duration-300 cursor-pointer">
                  <div className="text-3xl font-bold text-primary hover:text-secondary transition-colors duration-300">100%</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors duration-300">PERSONALIZED</div>
                </div>
              </div>

              {/* BUTTON */}
              <div ref={buttonRef} className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button
                  size="lg"
                  asChild
                  className="group overflow-hidden bg-primary text-primary-foreground px-8 py-6 text-lg font-medium hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-primary/25 relative"
                >
                  <Link href={"/generate-program"} className="flex items-center font-mono relative z-10">
                    Build Your Program
                    <ArrowRightIcon className="ml-2 size-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* RIGHT SIDE CONTENT */}
            <div className="lg:col-span-5 relative">
              {/* CORNER PIECES */}
              <div className="absolute -inset-4 pointer-events-none">
                <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-border" />
                <div className="absolute top-0 right-0 w-16 h-16 border-r-2 border-t-2 border-border" />
                <div className="absolute bottom-0 left-0 w-16 h-16 border-l-2 border-b-2 border-border" />
                <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-border" />
              </div>

              {/* IMAGE CONTANINER */}
              <div className="relative aspect-square max-w-lg mx-auto">
                <div className="relative overflow-hidden rounded-lg bg-cyber-black">
                  <img
                    src="/Fitnessguru-profile.png"
                    alt="FitnessGuru Coach"
                    className="size-full object-cover object-center"
                  />

                  {/* SCAN LINE */}
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,transparent_calc(50%-1px),var(--cyber-glow-primary)_50%,transparent_calc(50%+1px),transparent_100%)] bg-[length:100%_8px] animate-scanline pointer-events-none" />

                  {/* DECORATIONS ON TOP THE IMAGE */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/3 left-1/3 w-1/3 h-1/3 border border-primary/40 rounded-full" />

                    {/* Targeting lines */}
                    <div className="absolute top-1/2 left-0 w-1/4 h-px bg-primary/50" />
                    <div className="absolute top-1/2 right-0 w-1/4 h-px bg-primary/50" />
                    <div className="absolute top-0 left-1/2 h-1/4 w-px bg-primary/50" />
                    <div className="absolute bottom-0 left-1/2 h-1/4 w-px bg-primary/50" />
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                </div>

                {/* TERMINAL OVERLAY */}
                <TerminalOverlay />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTIONS */}
      <Testimonials />
      <Statistics />
      <FAQ />
      <CallToAction />
    </div>
  );
};
export default HomePage;
