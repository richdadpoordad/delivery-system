"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function GoogleCallbackHandler() {
  const router = useRouter();

  useEffect(() => {
    /* Read user data from response header if present */
    const userDataHeader = document
      .querySelector('meta[name="x-user-data"]')
      ?.getAttribute("content");

    if (userDataHeader) {
      try {
        const user = JSON.parse(userDataHeader);
        localStorage.setItem("user", JSON.stringify(user));
      } catch (e) {
        console.error("Failed to parse user data:", e);
      }
    }

    /* Check for query errors */
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");

    if (error) {
      console.error("Google callback error:", error);
      // Error will be displayed on the page
      return;
    }

    /* Success - page already redirected by route handler */
  }, [router]);

  return null;
}
