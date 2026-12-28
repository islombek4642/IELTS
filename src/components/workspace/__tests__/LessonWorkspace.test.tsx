import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { TASK2_MODULES } from "@/data/task2-modules";
import { LessonWorkspace } from "../LessonWorkspace";

vi.mock("next/navigation", () => ({
  usePathname: () => "/writing/task-2/agree-disagree/remote-work-productivity",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("LessonWorkspace", () => {
  it("renders all 6 steps and updates live word count without cluttering with sample feedback", () => {
    const mod = TASK2_MODULES[0];
    const lesson = mod.lessons[0];

    render(
      <ThemeProvider attribute="class" defaultTheme="light">
        <I18nProvider>
          <LessonWorkspace moduleItem={mod} lesson={lesson} />
        </I18nProvider>
      </ThemeProvider>
    );

    expect(screen.getByText("Savolni tushunish")).toBeTruthy();
    expect(screen.getByText("Introduction")).toBeTruthy();
    expect(screen.getByText("Body 1")).toBeTruthy();
    expect(screen.getByText("Body 2")).toBeTruthy();
    expect(screen.getByText("Conclusion")).toBeTruthy();
    expect(screen.getByText("To‘liq Essay")).toBeTruthy();

    // No sample AI Tutor feedback should be visible before submission
    expect(screen.queryByText("AI Ustoz tahlili")).toBeNull();

    const textareas = screen.getAllByRole("textbox");
    fireEvent.change(textareas[0], {
      target: { value: "Remote work improves focus significantly." },
    });

    const badges = screen.getAllByTestId("word-count-badge");
    expect(badges[0].textContent).toBe("5");
  });
});
