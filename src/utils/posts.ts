export type PostLike = {
  id: string;
  data: {
    title: string;
    date: Date;
    tags: string[];
    draft?: boolean;
  };
};

export function sortPostsByDateDesc<TPost extends PostLike>(posts: TPost[]): TPost[] {
  return [...posts].sort((left, right) => right.data.date.getTime() - left.data.date.getTime());
}

export function getVisiblePosts<TPost extends PostLike>(
  posts: TPost[],
  options: { includeDrafts: boolean }
): TPost[] {
  if (options.includeDrafts) {
    return posts;
  }

  return posts.filter((post) => !post.data.draft);
}

export function collectTagCounts(posts: PostLike[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((left, right) => left.tag.localeCompare(right.tag));
}
