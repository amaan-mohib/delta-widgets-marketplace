"use client";

import { Button, Title3 } from "@fluentui/react-components";
import { useState } from "react";
import { regenerateManifests } from "./actions";

export default function Manifests() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function regenerate() {
    setBusy(true);
    setMessage("Updating both files in R2...");
    try {
      const manifests = await regenerateManifests();
      if (!manifests) {
        setMessage("Sign in as an administrator and try again.");
        return;
      }
      const { notifications, updates } = manifests;
      const result = (value: { ok: boolean; count?: number }) =>
        value.ok ? `published (${value.count})` : "failed";
      setMessage(
        `Notifications: ${result(notifications)}. Widget updates: ${result(updates)}. ` +
          (notifications.ok && updates.ok
            ? "Cached responses may take a few minutes to refresh."
            : "Retry to rebuild both files."),
      );
    } catch {
      setMessage(
        "Could not confirm publication. Check the server logs and retry.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="my-5 flex flex-col items-start gap-2">
      <Title3>Desktop manifests</Title3>
      <p>
        Rebuild notifications.json and updates.json in R2 from current
        marketplace data.
      </p>
      <Button appearance="primary" disabled={busy} onClick={regenerate}>
        {busy ? "Regenerating..." : "Regenerate both manifests"}
      </Button>
      <div role="status">{message}</div>
    </section>
  );
}
