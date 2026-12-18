import backup from "../lib/official-backup.json";
import {
  channels,
  feedUrl,
  groupUploads,
  parseFeed,
  type Channel,
} from "../lib/official";
import { OfficialShelf } from "./OfficialShelf";

async function readChannel(channel: Channel) {
  try {
    const response = await fetch(feedUrl(channel), {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) throw new Error(String(response.status));
    const videos = parseFeed(await response.text(), channel);
    if (videos.length) return { videos, cached: false };
  } catch (error) {
    console.warn(
      "Feed unavailable",
      channel,
      error instanceof Error ? error.message : "error",
    );
  }
  return {
    videos: backup
      .filter((video) => video.channel === channel)
      .map((video) => ({ ...video, channel })),
    cached: true,
  };
}

export async function OfficialEpisodes({
  query,
  exact,
}: {
  query?: string;
  exact?: string;
}) {
  const results = await Promise.all(
    (Object.keys(channels) as Channel[]).map(readChannel),
  );
  const groups = groupUploads(
    results.flatMap((result) => result.videos),
    query,
    exact,
  );
  if (!groups.length) return null;
  return (
    <OfficialShelf
      groups={groups}
      cached={results.some((result) => result.cached)}
    />
  );
}
