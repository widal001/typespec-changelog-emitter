import { resolvePath } from "@typespec/compiler";
import { createTester } from "@typespec/compiler/testing";

// #########################################################
// # Create testers
// #########################################################

// Basic tester for simple tests
export const BaseEmitterTester = createTester(
  resolvePath(import.meta.dirname, ".."),
  {
    libraries: ["emitter-test"],
  }
)
  .importLibraries()
  .emit("emitter-test");

// Tester for versioning with emitter
export const VersioningEmitterTester = createTester(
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
export async function emitWithoutVersioning(
  code: string,
  options = {}
): Promise<Record<string, string>> {
  const host = await VersioningEmitterTester.createInstance();
  const { outputs } = await host.compile(code, {
    compilerOptions: {
      options: { "emitter-test": { ...options } },
    },
  });

  return outputs;
}

/**
 * Emit with versioning
 * @param code - The TypeSpec code to emit
 * @param options - The options to pass to the emitter
 * @returns The outputs of the emitter
 */
export async function emitWithVersioning(
  code: string,
  options = {}
): Promise<Record<string, string>> {
  const host = await VersioningEmitterTester.createInstance();
  const { outputs } = await host.compile(code, {
    compilerOptions: {
      options: { "emitter-test": { ...options } },
    },
  });

  return outputs;
}
