"use client";

import { useEffect, useState } from "react";

/** Same breakpoint as Tailwind's `max-sm:` (width < 40rem). */
export const PHONE_QUERY = "(width < 40rem)";

/**
 * True on phones. Starts false (what the server renders), so server-rendered sections show their
 * desktop markup first and switch right after hydration. Use it only for sections that are below
 * the fold at load, where the switch can't shift anything on screen.
 */
export function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
}
