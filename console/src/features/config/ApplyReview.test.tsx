// The change note of the apply review (configuration.md §10): it is recorded with the version
// and in the audit log, so it must never be skipped, cut, lost to a refusal or reused.
import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { EngineApi } from "@/api/engine";
import { renderRoutes } from "@/lib/test/router";
import { channelRoutes, typeNote } from "./testActions";
import { engineFailure, stubApi } from "./testFixtures";

const noteField = () => screen.getByRole("textbox", { name: /^Change note/ }) as HTMLInputElement;

async function openReview(api: EngineApi = stubApi()) {
  const rendered = renderRoutes(channelRoutes, "/channels/results/edit", { api });
  await screen.findByRole("heading", { level: 1, name: "Results to LIS" });
  await rendered.user.click(screen.getByRole("button", { name: "Save and apply" }));
  const dialog = await screen.findByRole("alertdialog", { name: "Apply configuration version 8?" });
  return { ...rendered, dialog };
}

describe("the change note of the apply review", () => {
  it("refuses a blank note and puts the cursor in it", async () => {
    const api = stubApi();
    const { user, dialog } = await openReview(api);
    await user.click(within(dialog).getByRole("button", { name: "Apply version 8" }));
    expect(within(dialog).getByText("Enter why you are making this change.")).toBeTruthy();
    expect(document.activeElement).toBe(noteField());
    expect(api.applyConfig).not.toHaveBeenCalled();
  });

  it("refuses a note over 500 characters", async () => {
    const api = stubApi();
    const { user, dialog } = await openReview(api);
    await user.click(noteField());
    await user.paste("x".repeat(501));
    expect(
      within(dialog).getByText("Shorten the note to 500 characters or fewer (now 501)."),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Apply version 8" }));
    expect(api.applyConfig).not.toHaveBeenCalled();
  });

  it("applies with the note when Enter is pressed in it", async () => {
    const api = stubApi();
    const { user } = await openReview(api);
    await typeNote(user, "Synthetic reason{Enter}");
    await screen.findByText("Navigated to /channels/results");
    expect(api.applyConfig.mock.calls[0]?.[1]).toBe("Synthetic reason");
  });

  it("keeps the note when the engine refuses the change, and applies with it next time", async () => {
    const api = stubApi();
    api.applyConfig.mockRejectedValueOnce(
      engineFailure("conflict", "The configuration changed since it was shown."),
    );
    const { user, dialog } = await openReview(api);
    await typeNote(user, "Synthetic reason");
    await user.click(within(dialog).getByRole("button", { name: "Apply version 8" }));
    await screen.findByText("Not applied: the running configuration is unchanged");
    expect(screen.queryByRole("alertdialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Save and apply" }));
    const again = await screen.findByRole("alertdialog", {
      name: "Apply configuration version 8?",
    });
    expect(noteField().value).toBe("Synthetic reason");
    await user.click(within(again).getByRole("button", { name: "Apply version 8" }));
    await screen.findByText("Navigated to /channels/results");
    expect(api.applyConfig).toHaveBeenCalledTimes(2);
    expect(api.applyConfig.mock.calls[1]?.[1]).toBe("Synthetic reason");
  });

  it("clears the note on Cancel, so the next review asks again", async () => {
    const { user, dialog } = await openReview();
    await typeNote(user, "Synthetic reason");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

    await user.click(screen.getByRole("button", { name: "Save and apply" }));
    await screen.findByRole("alertdialog", { name: "Apply configuration version 8?" });
    expect(noteField().value).toBe("");
  });

  it("starts the next change with no note once one is applied", async () => {
    const api = stubApi();
    const { user, dialog, router } = await openReview(api);
    await typeNote(user, "Synthetic reason");
    await user.click(within(dialog).getByRole("button", { name: "Apply version 8" }));
    await screen.findByText("Navigated to /channels/results");

    await act(() => router.navigate("/channels/results/edit"));
    await screen.findByRole("heading", { level: 1, name: "Results to LIS" });
    await user.click(screen.getByRole("button", { name: "Save and apply" }));
    await screen.findByRole("alertdialog", { name: "Apply configuration version 8?" });
    expect(noteField().value).toBe("");
  });
});
