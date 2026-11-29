"use client";

import { useEffect } from "react";
import { merkeHerkunft } from "@/lib/herkunft";

/** Merkt sich beim ersten Besuch den Kanal (utm, Klick-ID, Referrer) – ohne Cookies. */
export function HerkunftErfassen() {
  useEffect(() => {
    merkeHerkunft();
  }, []);
  return null;
}
