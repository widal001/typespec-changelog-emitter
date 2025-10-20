import { it, describe } from "vitest";
import { strictEqual } from "node:assert";
import { emitWithVersioning } from "./tester.js";

describe("versioning", () => {
  it("should create separate files for each version", async () => {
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

    const outputs = await emitWithVersioning(code);

    // Check if separate files were created for each version
    if (Array.isArray(outputs)) {
      const v1File = outputs.find(
        (output: any) => output.path === "service.v1.txt"
      );
      const v2File = outputs.find(
        (output: any) => output.path === "service.v2.txt"
      );

      strictEqual(v1File?.content, "Version 1 content\n");
      strictEqual(v2File?.content, "Version 2 content\n");
    } else {
      // If outputs is not an array, check for versioned files
      strictEqual(outputs["service.v1.txt"], "Version 1 content\n");
      strictEqual(outputs["service.v2.txt"], "Version 2 content\n");
    }
  });
});
