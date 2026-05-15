import {
  collectTagCounts,
  getVisiblePosts,
  sortPostsByDateDesc
} from "./posts";

const posts = [
  {
    id: "web/xss-basics.mdx",
    data: {
      title: "XSS Basics",
      date: new Date("2026-04-20"),
      tags: ["xss", "web"],
      draft: false
    }
  },
  {
    id: "ctf/easy-sqli.mdx",
    data: {
      title: "Easy SQLi",
      date: new Date("2026-05-12"),
      tags: ["ctf", "web"],
      draft: false
    }
  },
  {
    id: "drafts/ssrf-lab.mdx",
    data: {
      title: "SSRF Lab",
      date: new Date("2026-05-13"),
      tags: ["ssrf", "web"],
      draft: true
    }
  }
];

describe("post utilities", () => {
  it("sorts posts by publish date from newest to oldest", () => {
    expect(sortPostsByDateDesc(posts).map((post) => post.id)).toEqual([
      "drafts/ssrf-lab.mdx",
      "ctf/easy-sqli.mdx",
      "web/xss-basics.mdx"
    ]);
  });

  it("hides drafts outside draft mode", () => {
    expect(getVisiblePosts(posts, { includeDrafts: false }).map((post) => post.id)).toEqual([
      "web/xss-basics.mdx",
      "ctf/easy-sqli.mdx"
    ]);
  });

  it("collects tag counts from visible posts alphabetically", () => {
    expect(collectTagCounts(getVisiblePosts(posts, { includeDrafts: false }))).toEqual([
      { tag: "ctf", count: 1 },
      { tag: "web", count: 2 },
      { tag: "xss", count: 1 }
    ]);
  });
});
