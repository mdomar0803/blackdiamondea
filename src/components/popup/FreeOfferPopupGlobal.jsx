"use client";

import { useEffect, useState } from "react";
import FreeOfferPopup from "./FreeOfferPopup";

/**
 * Shows the free-download popup after a short delay, or immediately when the
 * "Get Free AI" button dispatches the `open-free-offer-popup` event.
 * It stays quiet once the visitor has claimed the download or dismissed it
 * during the current browser session.
 */
export default function FreeOfferPopupGlobal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("bd_free_claimed") === "true") return;
      if (sessionStorage.getItem("free_popup_dismissed") === "true") return;
    } catch {
      // Storage can be unavailable in private browsing.
    }

    const timer = setTimeout(() => setIsOpen(true), 7000);

    const handleTriggerOpen = () => setIsOpen(true);
    window.addEventListener("open-free-offer-popup", handleTriggerOpen);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("open-free-offer-popup", handleTriggerOpen);
    };
  }, []);

  return <FreeOfferPopup isOpen={isOpen} setIsOpen={setIsOpen} />;
}
