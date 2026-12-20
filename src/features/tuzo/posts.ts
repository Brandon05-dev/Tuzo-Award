import postData from "./content/posts.json";
import type { Block } from "./components";

export type Post = { slug: string; title: string; date: string; blocks: Block[] };

export const posts = postData as Post[];

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
