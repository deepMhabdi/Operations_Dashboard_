import { describe, expect, it } from "vitest";
import { parseCallQuery } from "./callQuery";

describe("parseCallQuery", () => {
  it("falls back when sort, order, and page are invalid", () => {
    const filters = parseCallQuery({
      sortBy: "name",
      order: "sideways",
      page: "0",
      pageSize: "nope",
      outcome: "busy",
      from: "15-06-2024",
    });

    expect(filters).toMatchObject({
      sortBy: "startTime",
      order: "desc",
      page: 1,
      pageSize: 10,
      outcome: undefined,
      from: undefined,
    });
  });
});
