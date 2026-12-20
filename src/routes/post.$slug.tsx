import { createFileRoute, notFound } from "@tanstack/react-router";

import { PostPage } from "@/features/tuzo/pages/media";
import { posts } from "@/features/tuzo/posts";
import { seo } from "@/lib/seo";

const findPost = (slug: string) => posts.find((post) => post.slug === slug);

export const Route = createFileRoute("/post/$slug")({
  loader: ({ params }) => {
    const post = findPost(params.slug);
    if (!post) throw notFound();
    return { title: post.title };
  },
  head: ({ loaderData }) =>
    loaderData ? seo(`${loaderData.title} | Tuzo Awards`, loaderData.title) : {},
  component: function PostRoute() {
    const post = findPost(Route.useParams().slug);
    return post ? <PostPage post={post} /> : null;
  },
});
