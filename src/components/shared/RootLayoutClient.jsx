// src/components/shared/RootLayoutClient.jsx
"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/shared/header";
import Footer from "@/components/shared/footer";
import { ThemeProvider } from "@/components/theme-provider";
import TelegramButton from "@/components/shared/TelegramButton";
import GetFreeAIButton from "@/components/shared/GetFreeAIButton";
import AIChatWidget from "@/components/chat/AIChatWidget";
import ScrollToTop from "@/components/shared/scroll-to-top";
import SocialSidebar from "@/components/shared/SocialSidebar";
import Script from "next/script";
import FreeOfferPopupGlobal from "@/components/popup/FreeOfferPopupGlobal";

export default function RootLayoutClient({ children }) {
  const pathname = usePathname();
  const isResellerRoute = pathname?.startsWith("/reseller");

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      {!isResellerRoute && (
        <div className="sticky top-0 z-50">
          <Header />
        </div>
      )}

      <main className={isResellerRoute ? "min-h-screen" : "min-h-[70vh]"}>
        {children}
      </main>

      {!isResellerRoute && (
        <footer>
          <Footer />
        </footer>
      )}

      {!isResellerRoute && (
        <>
          <SocialSidebar />
          <ScrollToTop />
          <GetFreeAIButton />
          <AIChatWidget />
          <TelegramButton />
          {/* <FreeOfferPopupGlobal /> */}
        </>
      )}

      {/* Histats */}
      <Script
        id="histats"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            var _Hasync = _Hasync || [];
            _Hasync.push(['Histats.start', '1,4238682,4,0,0,0,00010000']);
            _Hasync.push(['Histats.fasi', '1']);
            _Hasync.push(['Histats.track_hits', '']);

            (function() {
              var hs = document.createElement('script');
              hs.type = 'text/javascript';
              hs.async = true;
              hs.src = 'https://s10.histats.com/js15_as.js';

              (document.getElementsByTagName('head')[0] ||
               document.getElementsByTagName('body')[0])
                .appendChild(hs);
            })();
          `,
        }}
      />
    </ThemeProvider>
  );
}