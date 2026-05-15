import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { getVisiblePosts, sortPostsByDateDesc } from "@/utils/posts";

export async function GET(context: { site: URL }) {
  const posts = sortPostsByDateDesc(
    getVisiblePosts(await getCollection("posts"), { includeDrafts: false })
  );

  return rss({
    title: "SecNotes",
    description: "网络安全学习、漏洞复现、CTF writeup 与工具笔记。",
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/posts/${post.id}/`
    }))
  });
}
