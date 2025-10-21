import { it, describe } from "vitest";
import { strictEqual, deepStrictEqual } from "node:assert";
import { emit } from "./tester.js";

describe("without versions", () => {
  it("should emit a single file with all operations", async () => {
    const outputs = await emit(`
      namespace Service {
        op test(): void;
        op test2(): void;
      }
    `);
    strictEqual(outputs["output.txt"], "Operations found:\n- test\n- test2\n");
  });
});

describe("with versions", () => {
  it("should emit separate files for each version", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }
        
        @added(Versions.v1)
        op getV1(): string;
        
        @added(Versions.v2)
        op getV2(): string;
      }
    `;

    const outputs = await emit(code);
    strictEqual(Object.keys(outputs).length, 2);
    deepStrictEqual(
      Object.keys(outputs).sort(),
      ["Service.v1.output.txt", "Service.v2.output.txt"].sort()
    );
  });
});
