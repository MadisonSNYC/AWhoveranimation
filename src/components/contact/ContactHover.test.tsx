import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactHover, { type ContactHoverProps } from "./ContactHover";

const renderCH = (props: Partial<ContactHoverProps> = {}) => {
  const onActivate = vi.fn();
  const result = render(
    <div style={{ width: 600, height: 400 }}>
      <ContactHover onActivate={onActivate} {...props} />
    </div>
  );
  const btn = screen.getByRole("button", { name: /open contact/i });
  return { ...result, btn, onActivate };
};

describe("ContactHover", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders with default aria-label and role", () => {
    const { btn } = renderCH();
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute("aria-label", "Open contact");
  });

  it("supports custom label and ariaLabel", () => {
    render(
      <ContactHover
        label="CONTACT"
        ariaLabel="Open contact form"
        onActivate={() => {}}
      />
    );
    const btn = screen.getByRole("button", { name: /open contact form/i });
    expect(btn).toBeInTheDocument();
    expect(screen.getByText("CONTACT")).toBeInTheDocument();
  });

  it("activates via keyboard Enter and Space", async () => {
    const user = userEvent.setup();
    const { btn, onActivate } = renderCH();
    btn.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onActivate).toHaveBeenCalledTimes(2);
  });

  it("activates via click (mouse/touch)", async () => {
    const user = userEvent.setup();
    const { btn, onActivate } = renderCH();
    await user.click(btn);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it("applies theming and grid config via CSS variables", () => {
    const { container } = render(
      <ContactHover
        onActivate={() => {}}
        colors={{ bg: "#112233", circle: "#445566", text: "#FFFFFF", accent: "#FF00AA" }}
        grid={{ show: true, cell: 32, stroke: "rgba(255,255,255,0.2)", color: "transparent" }}
      />
    );
    const root = container.querySelector("div.bg-\\[var\\(--ch-bg\\)\\]") as HTMLElement;
    expect(root).toBeTruthy();
    // CSS variables are inline on style; JSDOM exposes via style property
    expect(root.style.getPropertyValue("--ch-bg")).toBe("#112233");
    expect(root.style.getPropertyValue("--cell")).toBe("32px");
  });

  it("hides grid when grid.show=false", () => {
    const { container } = render(<ContactHover onActivate={() => {}} grid={{ show: false }} />);
    const grid = container.querySelector(".ch-grid");
    expect(grid).toBeNull();
  });

  it("shows grid when grid.show=true", () => {
    const { container } = render(<ContactHover onActivate={() => {}} grid={{ show: true }} />);
    const grid = container.querySelector(".ch-grid");
    expect(grid).toBeTruthy();
  });
});