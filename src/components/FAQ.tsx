"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const faqs = [
  {
    question: "How does the AI create personalized workout plans?",
    answer: "Our AI analyzes your fitness goals, current level, available equipment, time constraints, and any physical limitations to create a customized plan. It then uses your feedback and progress data to continuously optimize your workouts for better results."
  },
  {
    question: "Is FitnessGuru suitable for beginners?",
    answer: "Absolutely! Our AI is designed to work with all fitness levels from complete beginners to advanced athletes. The AI will start with your current fitness level and gradually progress your workouts as you get stronger and more confident."
  },
  {
    question: "How much does FitnessGuru cost?",
    answer: "We offer a free tier to get you started with basic workout and diet plans. Premium features include advanced analytics, personalized coaching, and unlimited plan generations starting at just $9.99/month."
  },
  {
    question: "Can I use FitnessGuru without gym equipment?",
    answer: "Yes! Our AI can create effective workout plans using just bodyweight exercises, or it can incorporate whatever equipment you have available - from a full gym setup to just a set of dumbbells at home."
  },
  {
    question: "How quickly will I see results?",
    answer: "Most users start seeing improvements in energy and strength within the first 2-3 weeks. Visible physical changes typically become apparent after 4-6 weeks of consistent training with our AI-generated plans."
  }
];

const FAQ = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const accordionRef = useRef<HTMLDivElement>(null);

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

      // Accordion items animation
      if (accordionRef.current) {
        const items = accordionRef.current.querySelectorAll('[data-accordion-item]');
        gsap.fromTo(items,
          { opacity: 0, x: -50 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: accordionRef.current,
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
    <section ref={sectionRef} className="py-24 bg-background">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* SECTION HEADER */}
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            Frequently Asked <span className="text-primary">Questions</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Got questions? We've got answers to help you get started
          </p>
        </div>

        {/* FAQ ACCORDION */}
        <Accordion ref={accordionRef} type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem 
              key={index} 
              value={`item-${index}`}
              data-accordion-item
              className="border border-border rounded-lg px-6 bg-card/30 backdrop-blur-sm hover:bg-card/50 hover:border-primary/30 transition-all duration-300"
            >
              <AccordionTrigger className="text-left font-semibold hover:text-primary transition-colors group">
                <span className="group-hover:translate-x-2 transition-transform duration-300">
                  {faq.question}
                </span>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQ;