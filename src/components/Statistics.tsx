"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  {
    number: "1000+",
    label: "Happy Users",
    description: "Transformed Lives"
  },
  {
    number: "95%",
    label: "Success Rate", 
    description: "Goal Achievement"
  },
  {
    number: "4.9",
    label: "Rating",
    description: "User Satisfaction"
  },
  {
    number: "24/7",
    label: "AI Support",
    description: "Always Available"
  }
];

const Statistics = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (statsRef.current) {
        const statElements = statsRef.current.querySelectorAll('.stat-item');
        
        gsap.fromTo(statElements,
          { opacity: 0, y: 80, scale: 0.8 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: "power2.out",
            scrollTrigger: {
              trigger: statsRef.current,
              start: "top 80%",
              end: "bottom 20%",
              toggleActions: "play none none reverse"
            }
          }
        );

        // Number counter animation
        statElements.forEach((stat, index) => {
          const numberElement = stat.querySelector('.stat-number');
          if (numberElement) {
            gsap.fromTo(numberElement,
              { scale: 0.5, rotation: -180 },
              {
                scale: 1,
                rotation: 0,
                duration: 1,
                delay: index * 0.15 + 0.3,
                ease: "back.out(1.7)",
                scrollTrigger: {
                  trigger: stat,
                  start: "top 80%",
                  toggleActions: "play none none reverse"
                }
              }
            );
          }
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-20 bg-gradient-to-b from-background to-background/50">
      <div className="container mx-auto px-4">
        <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, index) => (
            <div key={index} className="stat-item space-y-2 hover:scale-110 transition-transform duration-300 cursor-pointer group">
              <div className="stat-number text-4xl md:text-5xl font-bold text-primary font-mono group-hover:text-secondary transition-colors duration-300">
                {stat.number}
              </div>
              <div className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                {stat.label}
              </div>
              <div className="text-sm text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                {stat.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Statistics;