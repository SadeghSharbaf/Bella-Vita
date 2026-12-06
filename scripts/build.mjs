import {
  cp,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  stat,
} from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
const root = fileURLToPath(new URL("../", import.meta.url));
const staging = join(root, "dist.incoming");
await mkdir(staging, { recursive: true });
for (const name of await readdir(join(root, "apps/web"))) {
  if (name.endsWith(".js"))
    execFileSync(process.execPath, ["--check", join(root, "apps/web", name)]);
  await cp(join(root, "apps/web", name), join(staging, name), {
    recursive: true,
  });
}
await cp(
  join(root, "packages/design-tokens/tokens.css"),
  join(staging, "tokens.css"),
);
for (const directory of ["concepts", "moodboards"])
  await cp(
    join(root, "design", directory),
    join(staging, "design", directory),
    { recursive: true },
  );
for (const image of [
  "hero",
  "facial",
  "massage",
  "hair",
  "nails",
  "body",
  "wellness",
]) {
  const b = await readFile(join(staging, "public/images", image + ".webp"));
  if (b.toString("ascii", 8, 12) !== "WEBP")
    throw new Error("Invalid photograph: " + image);
}
await stat(join(staging, "fonts.css"));
await rm(join(root, "dist"), { recursive: true, force: true });
await rename(staging, join(root, "dist"));
console.log("Built local preview in dist/");
