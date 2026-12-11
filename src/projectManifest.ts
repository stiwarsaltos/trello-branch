import * as fs from "fs/promises";
import * as path from "path";

/** Back si el repo tiene composer.json; si no, front. */
export async function resolveRepoSide(
  repoPath: string
): Promise<"front" | "back"> {
  try {
    await fs.access(path.join(repoPath, "composer.json"));
    return "back";
  } catch {
    return "front";
  }
}
