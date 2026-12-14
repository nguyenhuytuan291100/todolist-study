import test from "node:test";
import assert from "assert";
import { getMessage } from "./message";

test("returns the expected health message", () => {
  assert.equal(
    getMessage(),
    "Walking skeleton is running"
  );
});