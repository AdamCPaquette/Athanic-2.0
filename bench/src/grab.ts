import { grabPage as grab } from "@athanic/engine";

/** The page grabber now lives in the engine, where the app's brand intake uses it too. */
export async function grabPage(url: string, outDir: string): Promise<void> {
  await grab(url, outDir);
}
