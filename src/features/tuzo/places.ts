import data from "./content/places.json";
import { countryNames } from "./site";

export type Place = {
  code: string;
  place: string;
  artist: string;
  license: string;
  licenseUrl: string;
  source: string;
};

/** One freely licensed photo for each of the eight markets, with its required credit. */
export const places = (data as Place[]).map((item) => ({
  ...item,
  country: countryNames[item.code] ?? item.code,
  src: `/images/countries/${item.code}.webp`,
}));
