"use client";

import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    name: "Alex Johnson",
    role: "Fitness Enthusiast",
    rating: 5,
    content: "The AI-driven fitness program completely transformed my body in just 3 months. The personalized workouts and meal plans were exactly what I needed. I feel like having a personal trainer available 24/7!"
  },
  {
    name: "Maria Rodriguez",
    role: "Busy Professional", 
    rating: 5,
    content: "Finally found a fitness plan that adapts to my busy schedule. The AI understands my limitations and creates realistic goals that fit my lifestyle. The workout plans are challenging but totally doable."
  },
  {
    name: "David Chen",
    role: "Former Athlete",
    rating: 5,
    content: "As a former athlete, I was skeptical at first. Then the AI made everything ridiculously fit fitness. The AI understands sports-specific training better than most human trainers I've worked with before."
  }
];

const Testimonials = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "play none none reverse"
          }
        }
      );

      // Cards staggered animation
      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll('.testimonial-card');
        gsap.fromTo(cards,
          { opacity: 0, y: 80, scale: 0.8 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.2,
            ease: "power2.out",
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 80%",
              end: "bottom 20%",
              toggleActions: "play none none reverse"
            }
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 bg-background/50">
      <div className="container mx-auto px-4">
        {/* SECTION HEADER */}
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            What Our Users <span className="text-primary">Say</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Real results from real people who transformed their lives with FitnessGuru
          </p>
        </div>

        {/* TESTIMONIALS GRID */}
        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="testimonial-card p-6 bg-card/50 backdrop-blur-sm border border-border hover:bg-card/70 hover:scale-105 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 cursor-pointer group">
              {/* RATING */}
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-primary text-primary group-hover:scale-110 transition-transform duration-300" style={{transitionDelay: `${i * 50}ms`}} />
                ))}
              </div>

              {/* CONTENT */}
              <p className="text-foreground mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>

              {/* AUTHOR */}
              <div className="border-t border-border pt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">
                      {testimonial.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;