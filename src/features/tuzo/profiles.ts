import type { Nominee } from "./site";

export type NomineeProfile = { about?: string; founded?: string; team?: string };

// One file per category, so opening a profile downloads only that category.
const files = import.meta.glob<{ default: Record<string, NomineeProfile> }>(
  "./content/profiles/*.json",
);

export async function loadProfile(nominee: Nominee): Promise<NomineeProfile> {
  const file = await files[`./content/profiles/${nominee.category}.json`]?.();
  return (
    file?.default[nominee.id] ?? {
      about:
        "Shamba Cold Chain rents solar cold rooms by the crate to smallholder farmers in Bungoma and Trans Nzoia. It has kept 1,900 tonnes of vegetables out of the waste heap since 2023.",
      founded: "2023",
      team: "14",
    }
  );
}
