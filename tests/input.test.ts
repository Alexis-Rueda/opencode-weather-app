import { describe, expect, test } from "bun:test";
import { parseIndex } from "../src/presentation/input.ts";

describe("parseIndex", () => {
  test("string vacío devuelve null", () => {
    expect(parseIndex("", 5)).toBeNull();
  });

  test("texto no numérico devuelve null", () => {
    expect(parseIndex("abc", 5)).toBeNull();
  });

  test("mezcla de números y texto devuelve null", () => {
    expect(parseIndex("1a", 5)).toBeNull();
  });

  test("'0' devuelve null (fuera de rango)", () => {
    expect(parseIndex("0", 5)).toBeNull();
  });

  test("número mayor que max devuelve null", () => {
    expect(parseIndex("6", 5)).toBeNull();
  });

  test("número negativo devuelve null", () => {
    expect(parseIndex("-1", 5)).toBeNull();
  });

  test("número decimal devuelve null", () => {
    expect(parseIndex("1.5", 5)).toBeNull();
  });

  test("primer elemento válido", () => {
    expect(parseIndex("1", 5)).toBe(1);
  });

  test("último elemento válido", () => {
    expect(parseIndex("5", 5)).toBe(5);
  });

  test("elemento intermedio válido", () => {
    expect(parseIndex("3", 10)).toBe(3);
  });

  test("con espacios extra hace trim", () => {
    expect(parseIndex("  3  ", 5)).toBe(3);
  });

  test("max = 1 solo acepta '1'", () => {
    expect(parseIndex("1", 1)).toBe(1);
    expect(parseIndex("2", 1)).toBeNull();
  });

  test("con whitespace no numérico devuelve null", () => {
    expect(parseIndex("   ", 5)).toBeNull();
  });
});
