import { parse } from "node-html-parser";
import { normalizeTitleKey } from "./unified";

export const channels = {
  "Muse Indonesia": "UCxxnxya_32jcKj4yN1_kD7A",
  "Ani-One Indonesia": "UCUn0hEbVJc273anl_0ozDMQ",
};
export type Channel = keyof typeof channels;
export type Upload = {
  id: string;
  title: string;
  channel: Channel;
  published: string;
};
export const feedUrl = (channel: Channel) =>
  "https://www.youtube.com/feeds/videos.xml?channel_id=" + channels[channel];

export function parseFeed(xml: string, channel: Channel): Upload[] {
  return parse(xml)
    .querySelectorAll("entry")
    .flatMap((entry) => {
      const field = (name: string) =>
        entry.childNodes
          .find((node) => "rawTagName" in node && node.rawTagName === name)
          ?.text.trim() ?? "";
      const id = field("yt:videoId");
      const title = field("title");
      const published = field("published");
      if (
        field("yt:channelId") !== channels[channel] ||
        !/^[\w-]{11}$/.test(id) ||
        !Number.isFinite(Date.parse(published)) ||
        !seriesName(title)
      )
        return [];
      return [{ id, title, channel, published }];
    });
}

function seriesName(title: string) {
  if (
    /#|trailer|preview|highlight|teaser|cuplikan|opening theme|ending theme|\bshorts?\b/i.test(
      title,
    )
  )
    return "";
  return (
    title
      .match(/^(.+?)\s*(?:[-–—:|]\s*)?\b(?:episode|ep\.?)\s*\d+\b/i)?.[1]
      .trim() ?? ""
  );
}

export function groupUploads(
  uploads: Upload[],
  query?: string,
  exact?: string,
) {
  const groups = new Map<string, { title: string; videos: Upload[] }>();
  const seen = new Set<string>();
  for (const video of [...uploads].sort(
    (a, b) => Date.parse(b.published) - Date.parse(a.published),
  )) {
    const title = seriesName(video.title);
    const key = normalizeTitleKey(title) || title.toLowerCase();
    if (
      !key ||
      seen.has(video.id) ||
      (exact && key !== normalizeTitleKey(exact))
    )
      continue;
    if (query && !key.includes(normalizeTitleKey(query) || query.toLowerCase()))
      continue;
    seen.add(video.id);
    const group = groups.get(key) ?? { title, videos: [] as Upload[] };
    group.videos.push(video);
    groups.set(key, group);
  }
  return [...groups.values()];
}
