"use client";
import Link from "next/link";
import Image from "next/image";
import Logo from "../../../public/logo.gif";
import { ThemeToggleButton } from "./theme-toggle-button";
import GoogleTranslate from "./google-translate";
import StickyHeader from "./sticky-header";
import { Button } from "../ui/button";
import { usePathname } from "next/navigation";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../ui/navigation-menu";
import MobileMenu from "./mobile-menu";
import {
  CloudDownload,
  Sparkles,
  LineChart,
  CalendarDays,
  Flame,
  ArrowUpRight,
} from "lucide-react";
import FreeOfferPopup from "../popup/FreeOfferPopup";
import { useState, useRef, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export const Header = () => {
  const [isFreePopupOpen, setIsFreePopupOpen] = useState(false);
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const pathname = usePathname();

  const navRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 300, y: 40 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <>
      <div className="relative w-full">
        <FreeOfferPopup
          isOpen={isFreePopupOpen}
          setIsOpen={setIsFreePopupOpen}
        />
      </div>

      <StickyHeader>
        <nav
          ref={navRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative w-full overflow-visible shadow-sm dark:shadow-[0_12px_40px_rgba(0,0,0,0.85)]"
        >
          {/* Interactive Cursor Spotlight Glow (Ocean Blue in Light, Gold in Dark) */}
          <div
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(420px circle at ${mousePos.x}px ${mousePos.y}px, rgba(245, 158, 11, 0.18), transparent 70%)`,
            }}
          />

          {/* Top Brand & Utility Bar */}
          <div className="relative bg-white/95 dark:bg-gradient-to-r dark:from-[#060608] dark:via-[#120E06] dark:to-[#060608] backdrop-blur-2xl py-2.5 lg:py-3.5 border-b border-slate-200/80 dark:border-amber-500/25 transition-colors duration-300">
            <div className="hidden dark:block absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent pointer-events-none" />

            <div className="container relative z-30 my-0 mx-auto px-4 flex justify-between items-center gap-4">
              {/* Dual-Theme Enhanced Logo Frame */}
              <Link
                href="/"
                aria-label="Black Diamond Special EA Home"
                className="group relative inline-flex items-center px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-sky-950 dark:from-[#0E0C08] dark:via-[#161108] dark:to-[#0E0C08] border border-sky-300/70 hover:border-sky-400 dark:border-amber-500/35 dark:hover:border-amber-400/80 shadow-[0_6px_20px_rgba(2,132,199,0.2)] hover:shadow-[0_8px_26px_rgba(2,132,199,0.38)] dark:shadow-[0_0_22px_rgba(245,158,11,0.16)] dark:hover:shadow-[0_0_30px_rgba(251,191,36,0.38)] transition-all duration-300 hover:scale-[1.02] overflow-hidden"
              >
                {/* Top Edge Accent Shine */}
                <span className="pointer-events-none absolute inset-x-3 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-sky-400 to-transparent dark:via-amber-400 opacity-85" />

                {/* Logo Image */}
                <div className="relative w-28 sm:w-36 md:w-44 flex items-center">
                  <Image
                    src={Logo}
                    alt="BlackDiamond Logo"
                    priority
                    className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02] drop-shadow-[0_2px_8px_rgba(2,132,199,0.25)] dark:drop-shadow-[0_0_14px_rgba(245,158,11,0.32)]"
                  />
                </div>
              </Link>

              {/* Right Utility Controls (Language & Theme Switcher) */}
              <div className="luxury-utility-controls flex items-center gap-3 sm:gap-4">
                <div className="flex items-center font-semibold">
                  <GoogleTranslate />
                </div>

                <div className="hidden lg:flex items-center gap-2 min-w-[36px] min-h-[36px]">
                  {isMounted && <ThemeToggleButton />}
                </div>

                <div className="lg:hidden min-w-[36px] min-h-[36px]">
                  {isMounted && <MobileMenu />}
                </div>
              </div>
            </div>
          </div>

          {/* Dual-Theme Navigation Bar */}
          <div className="relative hidden lg:block py-3.5 bg-slate-50/95 dark:bg-gradient-to-r dark:from-[#0A0805]/95 dark:via-[#1C1406]/95 dark:to-[#0A0805]/95 backdrop-blur-2xl border-b border-slate-200/90 dark:border-amber-400/40 shadow-sm dark:shadow-[0_10px_35px_rgba(245,158,11,0.16)] transition-colors duration-300">
            <div className="hidden dark:block absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/90 to-transparent pointer-events-none" />

            <div className="container relative z-30 my-0 mx-auto px-4 flex flex-wrap items-center justify-between gap-6">
              {/* Left Side Navigation Links */}
              <div className="size-fit">
                <ul className="flex items-center gap-8 xl:gap-10">
                  <li>
                    <Link
                      href="/"
                      className={`relative py-1.5 text-[15px] tracking-wider transition-all duration-300 ${
                        pathname === "/"
                          ? "text-sky-600 dark:text-amber-300 font-extrabold dark:drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]"
                          : "text-slate-800 dark:text-white hover:text-sky-600 dark:hover:text-amber-300 font-semibold"
                      }`}
                    >
                      Home
                      {pathname === "/" && (
                        <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-sky-600 dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-yellow-600 dark:shadow-[0_0_10px_#FBBF24]" />
                      )}
                    </Link>
                  </li>

                  {/* Special Pro Tools Menu Item */}
                  <li>
                    <Link
                      href="/special-pro-tools"
                      className={`relative py-1.5 text-[15px] tracking-wider transition-all duration-300 ${
                        pathname === "/special-pro-tools"
                          ? "text-sky-600 dark:text-amber-300 font-extrabold dark:drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]"
                          : "text-slate-800 dark:text-white hover:text-sky-600 dark:hover:text-amber-300 font-semibold"
                      }`}
                    >
                      Special Pro Tools
                      {pathname === "/special-pro-tools" && (
                        <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-sky-600 dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-yellow-600 dark:shadow-[0_0_10px_#FBBF24]" />
                      )}
                    </Link>
                  </li>

                  <li>
                    <Link
                      href="/brokers"
                      className={`relative py-1.5 text-[15px] tracking-wider transition-all duration-300 ${
                        pathname === "/brokers"
                          ? "text-sky-600 dark:text-amber-300 font-extrabold dark:drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]"
                          : "text-slate-800 dark:text-white hover:text-sky-600 dark:hover:text-amber-300 font-semibold"
                      }`}
                    >
                      Brokers
                      {pathname === "/brokers" && (
                        <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-sky-600 dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-yellow-600 dark:shadow-[0_0_10px_#FBBF24]" />
                      )}
                    </Link>
                  </li>

                  <li>
                    {isMounted ? (
                      <NavigationMenu>
                        <NavigationMenuList>
                          <NavigationMenuItem>
                            <NavigationMenuTrigger className="bg-transparent hover:bg-sky-50 focus:bg-sky-50 data-[state=open]:bg-sky-50 dark:hover:bg-amber-500/15 dark:focus:bg-amber-500/15 dark:data-[state=open]:bg-amber-500/15 rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-white hover:text-sky-600 dark:hover:text-amber-300 data-[state=open]:text-sky-600 dark:data-[state=open]:text-amber-300 duration-200 text-[15px] font-semibold tracking-wider cursor-pointer">
                              <span>Live Chart</span>
                            </NavigationMenuTrigger>

                            <NavigationMenuContent className="bg-white dark:bg-[#0D0B08]/95 backdrop-blur-2xl border border-slate-200 dark:border-amber-400/40 rounded-2xl shadow-xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
                              <ul className="w-[240px] p-2 space-y-1">
                                <li>
                                  <NavigationMenuLink asChild>
                                    <Link
                                      href="/live-forex-chart"
                                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                                        pathname === "/live-forex-chart"
                                          ? "bg-sky-50 text-sky-700 font-bold border border-sky-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/40"
                                          : "text-slate-700 dark:text-zinc-100 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-amber-500/15 dark:hover:text-amber-300"
                                      }`}
                                    >
                                      <LineChart className="w-4 h-4 text-sky-600 dark:text-amber-400" />
                                      <span>Live Forex Chart</span>
                                    </Link>
                                  </NavigationMenuLink>
                                </li>

                                <li>
                                  <NavigationMenuLink asChild>
                                    <Link
                                      href="/economic-calendar"
                                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                                        pathname === "/economic-calendar"
                                          ? "bg-sky-50 text-sky-700 font-bold border border-sky-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/40"
                                          : "text-slate-700 dark:text-zinc-100 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-amber-500/15 dark:hover:text-amber-300"
                                      }`}
                                    >
                                      <CalendarDays className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                      <span>Economic Calendar</span>
                                    </Link>
                                  </NavigationMenuLink>
                                </li>

                                <li>
                                  <NavigationMenuLink asChild>
                                    <Link
                                      href="/forex-heat-map"
                                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                                        pathname === "/forex-heat-map"
                                          ? "bg-sky-50 text-sky-700 font-bold border border-sky-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/40"
                                          : "text-slate-700 dark:text-zinc-100 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-amber-500/15 dark:hover:text-amber-300"
                                      }`}
                                    >
                                      <Flame className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                                      <span>Forex Heat Map</span>
                                    </Link>
                                  </NavigationMenuLink>
                                </li>
                              </ul>
                            </NavigationMenuContent>
                          </NavigationMenuItem>
                        </NavigationMenuList>
                      </NavigationMenu>
                    ) : (
                      <span className="px-2.5 py-1.5 text-slate-800 dark:text-white text-[15px] font-semibold tracking-wider">
                        Live Chart
                      </span>
                    )}
                  </li>

                  <li>
                    <Link
                      href="/contact-us"
                      className={`relative py-1.5 text-[15px] tracking-wider transition-all duration-300 ${
                        pathname === "/contact-us"
                          ? "text-sky-600 dark:text-amber-300 font-extrabold dark:drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]"
                          : "text-slate-800 dark:text-white hover:text-sky-600 dark:hover:text-amber-300 font-semibold"
                      }`}
                    >
                      Contact
                      {pathname === "/contact-us" && (
                        <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-sky-600 dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-yellow-600 dark:shadow-[0_0_10px_#FBBF24]" />
                      )}
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Right Side Dual-Theme Action Buttons */}
              <div className="flex items-center gap-3.5">
                <Button
                  onClick={() => setIsFreePopupOpen(true)}
                  className="h-10 px-5 rounded-xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 dark:from-amber-300 dark:via-amber-400 dark:to-yellow-600 hover:brightness-110 text-white dark:text-black font-extrabold text-sm tracking-wide shadow-[0_6px_20px_rgba(2,132,199,0.28)] dark:shadow-[0_0_25px_rgba(251,191,36,0.45)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-white dark:text-black animate-pulse" />
                  <span>Get Free AI</span>
                  <CloudDownload className="w-4 h-4 text-white dark:text-black" />
                </Button>

                <a
                  href="https://t.me/bdspecialea"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="outline"
                    className="h-10 px-4 rounded-xl bg-white hover:bg-sky-50 text-slate-900 hover:text-sky-700 dark:bg-[#11100D] dark:hover:bg-amber-500/15 dark:text-amber-100 dark:hover:text-white border-slate-200 hover:border-sky-300 dark:border-amber-500/45 dark:hover:border-amber-400 shadow-sm dark:shadow-[0_0_15px_rgba(245,158,11,0.15)] font-semibold text-sm tracking-wide transition-all duration-300 cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Join Telegram Channel</span>
                    <ArrowUpRight className="w-4 h-4 text-sky-600 dark:text-amber-300" />
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </nav>
      </StickyHeader>
    </>
  );
};