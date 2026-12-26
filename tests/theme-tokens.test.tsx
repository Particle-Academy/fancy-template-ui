// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Badge, Callout } from "@particle-academy/react-fancy";
import { TemplateBuilder, compile, openTemplate } from "../src";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/**
 * Classes are resolved the way Tailwind and the browser do: `/NN` is the alpha, and
 * `var(--token, fallback)` is the token when a host sets it, else the fallback.
 */
type Tokens = Record<string, string>;

function resolveVar(value: string, tokens: Tokens): string {
  const match = /^var\((--fancy-[a-z0-9-]+),(.*)\)$/.exec(value);
  if (!match) return value;
  return tokens[match[1] as string] ?? resolveVar(match[2] as string, tokens);
}

/** `dark:bg-[color:var(--fancy-p-x-500,var(--color-rose-500))]/10` to `dark:bg-rose-500/10`. */
function paint(cls: string, tokens: Tokens = {}): string {
  const match = /^(.*)-\[color:(.*)\](\/\d+)?$/.exec(cls);
  if (!match) return cls;
  const colour = resolveVar(match[2] as string, tokens).replace(/^var\(--color-([a-z]+-\d+)\)$/, "$1");
  return `${match[1]}-${colour}${match[3] ?? ""}`;
}

/** Every class of `el`, painted and sorted, so two elements can be compared whole. */
const classes = (el: Element, tokens?: Tokens) => [...el.classList].map((c) => paint(c, tokens)).sort();
/** The classes that still name a fixed palette colour once every token is set. */
const FIXED = /-(?:zinc|green|violet|indigo|blue)-\d+/;
/** Every token `el` reads, each set to a colour of its own. */
const allTokens = (el: Element): Tokens =>
  Object.fromEntries([...el.className.matchAll(/--fancy-[a-z0-9-]+/g)].map(([t], i) => [t, `#0000${String(i).padStart(2, "0")}`]));

const roots: Root[] = [];
afterEach(() => {
  act(() => roots.splice(0).forEach((r) => r.unmount()));
  document.body.innerHTML = "";
});
function mount(el: ReactElement): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(el));
  return host;
}
const only = (host: HTMLElement, sel: string, text: string) => {
  const found = [...host.querySelectorAll(sel)].filter((e) => e.textContent!.includes(text));
  expect(found).toHaveLength(1);
  return found[0]!;
};

/** A template holding one block the builder cannot map, which it keeps as written. */
function builder() {
  const written = compile(openTemplate({ fancyTemplate: 1, writer: "fine-print", variables: {}, document: { blocks: [{ type: "unknown-block", x: 1 }] } }).state).template;
  const host = mount(<TemplateBuilder value={written} onChange={() => {}} fields={[]} />);
  const select = host.querySelector<HTMLElement>("[data-ftb-select]")!;
  act(() => select.click());
  return { badge: only(host, "[data-react-fancy-badge]", "Read-only"), callout: only(host, "[data-react-fancy-callout]", "no matching block") };
}

describe("the notices for a kept block follow the kit's tokens", () => {
  it("with no token set, each is exactly what react-fancy paints in zinc", () => {
    const { badge, callout } = builder();
    const old = mount(<><Badge size="sm" color="zinc">x</Badge><Callout color="zinc">x</Callout></>);
    expect(classes(badge)).toEqual(classes(old.querySelector("[data-react-fancy-badge]")!));
    expect(classes(callout)).toEqual(classes(old.querySelector("[data-react-fancy-callout]")!));
  });

  it("setting the tokens repaints every colour, in light and dark", () => {
    const { badge, callout } = builder();
    for (const el of [badge, callout]) {
      const tokens = allTokens(el);
      expect(Object.keys(tokens).length).toBeGreaterThanOrEqual(4);
      expect(classes(el, tokens).filter((c) => FIXED.test(c))).toEqual([]);
    }
  });
});
