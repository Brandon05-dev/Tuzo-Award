import data from "./content/nominees.json";
import type { Nominee } from "./site";

/** Invented founder behind the sample nominee portal, so no real nominee's account is imitated. */
export const demoNominee: Nominee = {
  id: "DEMO2026",
  name: "Amani Wekesa",
  company: "Shamba Cold Chain",
  country: "ke",
  category: "agriculture-food",
  stage: "Rising",
  photo: null,
};

export const nominees: Nominee[] = [demoNominee, ...(data as Nominee[])];
export const nomineeById = new Map(nominees.map((nominee) => [nominee.id, nominee]));
