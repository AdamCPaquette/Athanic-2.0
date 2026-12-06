export interface StoredObject {
  body: Buffer;
  contentType: string;
}

/**
 * Where file bytes live. Keys are slash-separated paths; nothing is public, so every read
 * goes through the application, which checks who is asking first.
 */
export interface ObjectStore {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  /** The object, or null when there is none under this key. */
  get(key: string): Promise<StoredObject | null>;
  /** Removes the object. Removing one that is not there is not an error. */
  delete(key: string): Promise<void>;
}

const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Keys are built by the application, never taken from a request, but both stores still
 * refuse anything that is not a plain relative path, so a bad key cannot escape its root.
 */
export function assertKey(key: string): void {
  const segments = key.split("/");
  if (key.length > 512 || segments.some((s) => !SEGMENT.test(s) || s.includes(".."))) {
    throw new Error(`Invalid storage key: ${JSON.stringify(key)}`);
  }
}
