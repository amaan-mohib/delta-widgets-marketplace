export type Manifest = "notifications" | "updates";

export const manifestKey = (name: Manifest) => `manifests/${name}.json`;
