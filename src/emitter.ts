import {
  EmitContext,
  emitFile,
  resolvePath,
  Model,
  Namespace,
  Enum,
} from "@typespec/compiler";
import { getAllVersions } from "@typespec/versioning";
import { Changelog } from "./types.js";
import { logModelChanges } from "./utils/model.js";
import { logEnumChanges } from "./utils/enum.js";

export function generateChangelog(
  context: EmitContext,
  namespace: Namespace
): Changelog {
  const changelog: Changelog = {};
  const allVersions = getAllVersions(context.program, namespace);

  if (!allVersions) {
    return changelog;
  }

  // Process models
  const models = Array.from(namespace.models.values()) as Model[];
  for (const model of models) {
    logModelChanges(context, model, allVersions, changelog);
  }

  // Process enums (excluding Versions enum)
  const enums = Array.from(namespace.enums.values()) as Enum[];
  for (const enumType of enums) {
    logEnumChanges(context, enumType, allVersions, changelog);
  }

  return changelog;
}

export async function $onEmit(context: EmitContext) {
  const globalNamespace = context.program.getGlobalNamespaceType();
  const topLevelNamespaces = Array.from(globalNamespace.namespaces.values());

  // Iterate through all top-level namespaces (excluding the global TypeSpec namespace)
  for (const namespace of topLevelNamespaces) {
    // Skip the global TypeSpec namespace
    if (namespace.name === "TypeSpec") {
      continue;
    }

    // Generate and emit changelog for any namespace with models
    const changelog = generateChangelog(context, namespace);
    await emitFile(context.program, {
      path: resolvePath(context.emitterOutputDir, "changelog.json"),
      content: JSON.stringify(changelog, null, 2),
    });
  }
}
