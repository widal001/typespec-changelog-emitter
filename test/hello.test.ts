import { it, describe } from "vitest";
import { strictEqual } from "node:assert";
import { emitWithoutVersioning } from "./tester.js";

describe("hello", () => {
  it("emit output.txt with content hello world", async () => {
    const outputs = await emitWithoutVersioning(`op test(): void;`);
    strictEqual(outputs["output.txt"], "Hello world\n");
  });
});
