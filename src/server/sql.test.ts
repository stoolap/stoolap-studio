import { describe, expect, it } from "vitest";
import { classifyStatement, modifiesData, stripComments, transactionControl } from "./sql";

// The engine's lexer skips Unicode White_Space: U+0085 (NEL) is a space to
// it, U+FEFF (byte order mark) is not. JavaScript's trim() and \s have it
// the other way round.
const NEL = "\u0085";
const BOM = "﻿";

describe("whitespace as the engine reads it", () => {
  it("stripComments trims NEL and keeps a byte order mark", () => {
    expect(stripComments(`${NEL}SELECT 1${NEL}`)).toBe("SELECT 1");
    expect(stripComments(`${BOM}SELECT 1`)).toBe(`${BOM}SELECT 1`);
  });

  it("classifyStatement reads past a leading NEL", () => {
    expect(classifyStatement(`${NEL}SELECT 1`)).toBe("query");
    expect(classifyStatement(`${NEL}BEGIN`)).toBe("ddl");
    expect(classifyStatement(`${NEL}WITH a AS (SELECT 1) SELECT * FROM a`)).toBe("query");
    // The engine refuses a statement that starts with a byte order mark, so
    // it isn't taken for a query; it runs as written and the engine's error shows
    expect(classifyStatement(`${BOM}SELECT 1`)).toBe("dml");
  });

  it("modifiesData reads past a leading NEL", () => {
    expect(modifiesData(`${NEL}INSERT INTO t VALUES (1)`)).toBe(true);
    expect(modifiesData(`${NEL}WITH a AS (SELECT 1) DELETE FROM t`)).toBe(true);
  });

  it("transactionControl splits words on NEL", () => {
    expect(transactionControl(`${NEL}BEGIN`)).toBe("begin");
    expect(transactionControl(`START${NEL}TRANSACTION`)).toBe("begin");
    expect(transactionControl(`${NEL}COMMIT`)).toBe("commit");
    expect(transactionControl(`ROLLBACK${NEL}TO${NEL}s1`)).toBe("rollbackTo");
  });
});
