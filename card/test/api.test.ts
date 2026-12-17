import { describe, expect, it, vi } from "vitest";
import { JumboApi, JumboError, resolveEntryId, toJumboError } from "../src/data/api";
import { basket, mockHass, product, wsError } from "./helpers";

describe("JumboApi", () => {
  it("sends the contract messages with the entry id", async () => {
    const mock = mockHass({
      "jumbo/search": () => ({ products: [product("A")], total: 1 }),
      "jumbo/suggestions": () => ({ suggestions: ["melk"] }),
      "jumbo/basket/set_quantity": () => basket({ A: 2 }),
      "jumbo/earlier_bought": () => ({ products: [], total: 0 }),
      "jumbo/lists": () => ({ lists: [{ id: "L1", title: "Week", product_count: 3 }] }),
      "jumbo/list": () => ({ title: "Week", products: [], total: 0 }),
    });
    const api = new JumboApi(() => mock.hass, "entry-1");

    expect((await api.search("melk")).total).toBe(1);
    expect(await api.suggestions("me")).toEqual(["melk"]);
    expect((await api.setQuantity("A", 2)).line_count).toBe(1);
    await api.earlierBought(24);
    expect(await api.lists()).toHaveLength(1);
    await api.list("L1", 48, 12);

    expect(mock.sent).toEqual([
      { type: "jumbo/search", entry_id: "entry-1", query: "melk", offset: 0, limit: 24 },
      { type: "jumbo/suggestions", entry_id: "entry-1", query: "me" },
      { type: "jumbo/basket/set_quantity", entry_id: "entry-1", sku: "A", quantity: 2 },
      { type: "jumbo/earlier_bought", entry_id: "entry-1", offset: 24, limit: 24 },
      { type: "jumbo/lists", entry_id: "entry-1" },
      { type: "jumbo/list", entry_id: "entry-1", list_id: "L1", offset: 48, limit: 12 },
    ]);
  });

  it.each([
    ["not_found", "not_found"],
    ["auth_failed", "auth_failed"],
    ["unavailable", "unavailable"],
    ["invalid", "invalid"],
    ["unknown_command", "not_set_up"],
    ["service_validation_error", "action_failed"],
    ["home_assistant_error", "action_failed"],
    ["something_else", "unknown"],
  ])("maps websocket error %s to %s", async (code, kind) => {
    const mock = mockHass({
      "jumbo/search": () => {
        throw wsError(code, "Refused by Jumbo");
      },
    });
    const api = new JumboApi(() => mock.hass, "entry-1");
    const error = await api.search("x").catch((err: unknown) => err);
    expect(error).toBeInstanceOf(JumboError);
    expect(error).toMatchObject({ kind, detail: "Refused by Jumbo" });
  });

  it("maps errors of the basket subscription", async () => {
    const mock = mockHass({
      "jumbo/basket/subscribe": () => {
        throw wsError("auth_failed");
      },
    });
    const api = new JumboApi(() => mock.hass, "entry-1");
    await expect(api.subscribeBasket(() => undefined)).rejects.toMatchObject({
      kind: "auth_failed",
    });
  });

  it("subscribes without automatic resubscription", async () => {
    const mock = mockHass();
    const subscribe = vi.spyOn(mock.hass.connection, "subscribeMessage");
    const api = new JumboApi(() => mock.hass, "entry-1");
    await api.subscribeBasket(() => undefined);
    expect(subscribe).toHaveBeenCalledWith(
      expect.any(Function),
      { type: "jumbo/basket/subscribe", entry_id: "entry-1" },
      { resubscribe: false },
    );
  });

  it("turns anything else into an unknown error", () => {
    expect(toJumboError("boom")).toMatchObject({ kind: "unknown", detail: "boom" });
    expect(toJumboError(undefined).kind).toBe("unknown");
    expect(toJumboError({ message: "no code" })).toMatchObject({ kind: "unknown" });
  });
});

describe("resolveEntryId", () => {
  const entry = (entryId: string, state = "loaded") => ({
    entry_id: entryId,
    domain: "jumbo",
    title: "Jumbo",
    state,
  });

  it("returns the only loaded entry", async () => {
    const mock = mockHass();
    await expect(resolveEntryId(mock.hass)).resolves.toBe("entry-1");
    expect(mock.sent).toEqual([{ type: "config_entries/get", domain: "jumbo" }]);
  });

  it.each([
    ["not_set_up", []],
    ["not_loaded", [entry("a", "setup_retry")]],
    ["multiple_entries", [entry("a"), entry("b")]],
  ])("fails with %s", async (kind, entries) => {
    const mock = mockHass({ "config_entries/get": () => entries });
    await expect(resolveEntryId(mock.hass)).rejects.toMatchObject({ kind });
  });
});
