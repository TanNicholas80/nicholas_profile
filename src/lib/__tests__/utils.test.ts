import { describe, expect, it } from "vitest";
import { formatDateRange, formatFileSize, slugify } from "@/lib/utils";

describe("utils", () => {
  it("slugifies titles cleanly", () => {
    expect(slugify("Obsidian Commerce Engine v2!")).toBe(
      "obsidian-commerce-engine-v2",
    );
    expect(slugify("  Café & Résumé  ")).toBe("cafe-resume");
  });

  it("formats completed and current date ranges", () => {
    expect(
      formatDateRange(new Date("2024-03-01T00:00:00Z"), null, true),
    ).toBe("Mar 2024 — Present");
    expect(
      formatDateRange(
        new Date("2022-06-01T00:00:00Z"),
        new Date("2024-02-01T00:00:00Z"),
        false,
      ),
    ).toBe("Jun 2022 — Feb 2024");
  });

  it("formats file sizes clearly", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.00 MB");
  });
});
