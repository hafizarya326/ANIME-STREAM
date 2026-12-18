import test from "node:test";
import assert from "node:assert/strict";
import { channels, parseFeed, groupUploads } from "../lib/official";

const channel = "Muse Indonesia";
const entry = (title: string, id = "abcdefghi12", owner = channels[channel]) =>
  `<entry><yt:videoId>${id}</yt:videoId><yt:channelId>${owner}</yt:channelId>
  <published>2026-12-18T10:00:00Z</published><title>${title}</title></entry>`;

test("accept numbered episodes only from the expected channel", () => {
  const xml = [
    entry("Title &amp; Friends - Episode 01 [Takarir Indonesia]"),
    entry("Trailer Episode 01"), entry("Title opening theme"),
    entry("Title Episode 02", "../untrusted"),
    entry("Title Episode 03", "abcdefghi14", "wrong"),
  ].join("");
  assert.deepEqual(parseFeed(xml, channel).map(v => v.title), ["Title & Friends - Episode 01 [Takarir Indonesia]"]);
  assert.deepEqual(parseFeed("<html>Forbidden</html>", channel), []);
});

test("group series across channels, keep episode versions and distinct seasons", () => {
  const a = parseFeed(entry("Example S2 - Episode 02") + entry("Example S3 - Episode 01", "abcdefghi13"), channel);
  const b = parseFeed(entry("Example Season 2 Episode 2 - Sub Indo", "abcdefghi14", channels["Ani-One Indonesia"]), "Ani-One Indonesia");
  const videos = [...a,...a,...b];
  assert.deepEqual(groupUploads(videos).map(group => group.videos.length), [2,1]);
  assert.equal(groupUploads(videos,"Example Season 2").length,1);
  assert.equal(groupUploads(videos,undefined,"Example").length,0);
});
