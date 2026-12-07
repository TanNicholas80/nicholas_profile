import { describe, expect, it } from "vitest";
import { sanitizeRichText } from "@/lib/sanitize";

describe("sanitizeRichText", () => {
  it("preserves safe Tiptap semantic HTML tags", () => {
    const input =
      '<h2>Case Study</h2><p>Built with <strong>Next.js</strong> and <em>GSAP</em>.</p><ul><li>Fast</li></ul><a href="https://example.com" target="_blank">Visit</a>';
    const output = sanitizeRichText(input);

    expect(output).toContain("<h2>Case Study</h2>");
    expect(output).toContain("<strong>Next.js</strong>");
    expect(output).toContain('rel="noopener noreferrer"');
  });

  it("strips script tags, event handlers, and javascript: URIs", () => {
    const malicious =
      '<p onclick="alert(1)">Hello</p><script>alert("xss")</script><a href="javascript:alert(1)">Click</a><img src="x" onerror="alert(2)" />';
    const output = sanitizeRichText(malicious);

    expect(output).not.toContain("<script");
    expect(output).not.toContain("onclick");
    expect(output).not.toContain("onerror");
    expect(output).not.toContain("javascript:");
    expect(output).toContain("<p>Hello</p>");
  });

  it("returns empty string for empty input", () => {
    expect(sanitizeRichText("")).toBe("");
  });
});
