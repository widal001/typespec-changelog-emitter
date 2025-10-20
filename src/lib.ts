import { createTypeSpecLibrary } from "@typespec/compiler";

export const $lib = createTypeSpecLibrary({
  name: "emitter-test",
  diagnostics: {},
});

export const { reportDiagnostic, createDiagnostic } = $lib;
