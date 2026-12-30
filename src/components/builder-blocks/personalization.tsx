"use client";
import { createContext, useContext } from "react";
import { personalizeText } from "@/lib/personalization/text";

/** The signed-in customer's first name; fills {firstName} in text inputs. */
export const FirstName = createContext<string | null>(null);

export function usePersonalized<T extends object>(props: T): T {
  return personalizeText(props, useContext(FirstName));
}
