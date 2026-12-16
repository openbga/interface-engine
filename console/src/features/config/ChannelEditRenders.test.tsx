// How much of the channel form renders again, and why it must stay little: the form of a
// channel with many mapping rules has hundreds of fields, and rendering them all took most of
// a second, so the snapshot that arrives every second froze the page, and typing the change
// note did on every key.
import { act, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useSnapshotSync } from "@/api/hooks";
import type { Snapshot } from "@/api/types";
import { renderRoutes } from "@/lib/test/router";
import { ChannelEditPage } from "./ChannelEditPage";
import { channelLabel, group, textbox, typeNote } from "./testActions";
import { sampleSnapshot, stubApi } from "./testFixtures";

const renders = vi.hoisted(() => ({ fields: 0 }));

// Counts the renders of the form's text fields (the change note's aside). The counter reads the
// contexts that React Aria's fields read, so a new context value counts as it would for them.
vi.mock("@/components/TextField", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/components/TextField")>();
  const { createElement, useContext } = await import("react");
  const { FormContext, FormValidationContext } = await import("react-aria-components");
  function CountedTextField(props: Parameters<typeof real.TextField>[0]) {
    useContext(FormContext);
    useContext(FormValidationContext);
    if (props.name !== "changeNote") renders.fields += 1;
    return createElement(real.TextField, props);
  }
  return { TextField: CountedTextField };
});

/** Keeps the snapshot current from the engine's pushes, as the shell does. */
function WithSnapshots({ children }: { children: ReactNode }) {
  useSnapshotSync();
  return children;
}

async function openResults() {
  let push: (snapshot: Snapshot) => void = () => {};
  const api = stubApi({
    subscribeSnapshots: (onSnapshot) => {
      push = onSnapshot;
      return () => {};
    },
  });
  const rendered = renderRoutes(
    [
      {
        path: "/channels/:id/edit",
        element: (
          <WithSnapshots>
            <ChannelEditPage />
          </WithSnapshots>
        ),
      },
    ],
    "/channels/results/edit",
    { api },
  );
  await screen.findByRole("heading", { level: 1, name: "Results to LIS" });
  return { ...rendered, push: (snapshot: Snapshot) => act(() => push(snapshot)) };
}

describe("what renders again on the channel form", () => {
  it("renders no field for a snapshot, and the endpoint picker still shows the live state", async () => {
    const { user, push } = await openResults();
    await user.click(within(group("Source")).getByRole("combobox", { name: /^Endpoint/ }));
    await user.keyboard("{ArrowDown}");
    const option = await screen.findByRole("option", { name: /^Analyzer link/ });
    await vi.waitFor(() => expect(option.textContent).toContain("Listening"));

    renders.fields = 0;
    // A snapshot whose only change is its time, as most are, then one with a new state.
    await push({ ...sampleSnapshot(), takenAt: "2026-11-06T10:00:01Z" });
    const retrying = sampleSnapshot();
    retrying.takenAt = "2026-11-06T10:00:02Z";
    retrying.endpoints = retrying.endpoints.map((each) => ({ ...each, state: "retrying" }));
    await push(retrying);
    // The query hands snapshots to React later, in order: once the second shows, both have
    // been rendered.
    await vi.waitFor(() =>
      expect(screen.getByRole("option", { name: /^Analyzer link/ }).textContent).toContain(
        "Retrying",
      ),
    );
    expect(renders.fields).toBe(0);
  });

  it("renders only the field typed into once the form has changes", async () => {
    const { user } = await openResults();
    await user.type(channelLabel(), "!");

    renders.fields = 0;
    await user.type(textbox(group("Destination 1"), /^Label/), "!");
    expect(renders.fields).toBeGreaterThan(0);
    expect(renders.fields).toBeLessThanOrEqual(2);
  });

  it("renders no field of the form while the change note is typed", async () => {
    const { user } = await openResults();
    await user.click(screen.getByRole("button", { name: "Save and apply" }));
    await screen.findByRole("alertdialog", { name: "Apply configuration version 8?" });

    renders.fields = 0;
    await typeNote(user, "Synthetic reason");
    expect(renders.fields).toBe(0);
  });
});
