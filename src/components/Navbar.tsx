"use client";

import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";
import { DumbbellIcon, HomeIcon, UserIcon, ZapIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Button } from "./ui/button";

const Navbar = () => {
  const { isSignedIn } = useUser();
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navLinksRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial navbar animation
      gsap.fromTo(navRef.current, 
        { y: -100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }
      );

      // Logo hover animation
      if (logoRef.current) {
        const logoIcon = logoRef.current.querySelector('.logo-icon');
        const logoText = logoRef.current.querySelector('.logo-text');
        
        logoRef.current.addEventListener('mouseenter', () => {
          gsap.to(logoIcon, { rotation: 180, scale: 1.2, duration: 0.3 });
          gsap.to(logoText, { scale: 1.05, duration: 0.3 });
        });
        
        logoRef.current.addEventListener('mouseleave', () => {
          gsap.to(logoIcon, { rotation: 0, scale: 1, duration: 0.3 });
          gsap.to(logoText, { scale: 1, duration: 0.3 });
        });
      }

      // Navigation links animation
      if (navLinksRef.current) {
        const links = navLinksRef.current.querySelectorAll('a, button');
        links.forEach((link, index) => {
          gsap.fromTo(link,
            { opacity: 0, y: -20 },
            { opacity: 1, y: 0, duration: 0.5, delay: 0.2 + index * 0.1, ease: "power2.out" }
          );
        });
      }
    }, navRef);

    return () => ctx.revert();
  }, [isSignedIn]);

  return (
    <header ref={navRef} className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-md border-b border-border py-3">
      <div className="container mx-auto flex items-center justify-between">
        {/* LOGO */}
         <Link ref={logoRef} href="/" className="ml-2 flex items-center gap-2 cursor-pointer">
          <div className="logo-icon p-1 bg-primary/10 rounded hover:bg-primary/20 transition-colors duration-300">
            <ZapIcon className="w-4 h-4 text-primary" />
          </div>
          <span className="logo-text text-xl font-bold font-mono hover:text-primary transition-colors duration-300">
            Fitness<span className="text-primary">Guru</span>
          </span>
        </Link>

        {/* NAVIGATION */}
        <nav ref={navLinksRef} className="flex items-center gap-5">
          {isSignedIn ? (
            <>
              <Link
                href="/"
                className="group flex items-center gap-1.5 text-sm hover:text-primary transition-all duration-300 hover:scale-105"
              >
                <HomeIcon size={16} className="group-hover:rotate-12 transition-transform duration-300" />
                <span>Home</span>
              </Link>

              <Link
                href="/generate-program"
                className="group flex items-center gap-1.5 text-sm hover:text-primary transition-all duration-300 hover:scale-105"
              >
                <DumbbellIcon size={16} className="group-hover:rotate-12 transition-transform duration-300" />
                <span>Generate</span>
              </Link>

              <Link
                href="/profile"
                className="group flex items-center gap-1.5 text-sm hover:text-primary transition-all duration-300 hover:scale-105"
              >
                <UserIcon size={16} className="group-hover:rotate-12 transition-transform duration-300" />
                <span>Profile</span>
              </Link>
              <Button
                asChild
                variant="outline"
                className="ml-2 border-primary/50 text-primary hover:text-white hover:bg-primary/10 hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-primary/25"
              >
                <Link href="/generate-program">Get Started</Link>
              </Button>
              <UserButton />
            </>
          ) : (
            <>
              <SignInButton>
                <Button
                  variant={"outline"}
                  className="border-primary/50 text-primary hover:text-white hover:bg-primary/10 hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-primary/25"
                >
                  Sign In
                </Button>
              </SignInButton>

              <SignUpButton>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-primary/25">
                  Sign Up
                </Button>
              </SignUpButton>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
export default Navbar;
