"use client";

import { useEffect } from "react";
import { captureReferral } from "@/lib/referral";

export function RefCapture() {
  useEffect(() => captureReferral(), []);
  return null;
}
