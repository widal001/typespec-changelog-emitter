import { resolvePath } from "@typespec/compiler";
import { createTester } from "@typespec/compiler/testing";

// #########################################################
// # Create testers
// #########################################################

// Tester for emitter
export const EmitterTester = createTester(
  resolvePath(import.meta.dirname, ".."),
  {
    libraries: ["@typespec/versioning", "emitter-test"],
  }
)
  .importLibraries()
  .using("Versioning")
  .emit("emitter-test");

// #########################################################
// # Emitter functions
// #########################################################

/**
 * Emit without versioning
 * @param code - The code to emit
 * @param options - The options to pass to the emitter
 * @returns The outputs of the emitter
 */
export async function emit(
  code: string,
  options = {}
): Promise<Record<string, string>> {
  const host = await EmitterTester.createInstance();
  const [result, _] = await host.compileAndDiagnose(code, {
    compilerOptions: {
      options: { "emitter-test": { ...options } },
    },
  });

  return result.outputs;
}
