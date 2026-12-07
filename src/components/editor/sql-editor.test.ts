import { describe, expect, it } from "vitest";
import { StoolapDialect } from "./sql-editor";

describe("StoolapDialect", () => {
  it("completes the functions Stoolap 0.5.2 added", () => {
    const builtin = StoolapDialect.spec.builtin!.split(" ");
    for (const fn of ["regexp_replace", "json_set", "json_insert", "json_replace", "json_remove", "json_each"])
      expect(builtin).toContain(fn);
  });
});
