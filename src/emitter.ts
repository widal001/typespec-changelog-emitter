import {
  EmitContext,
  emitFile,
  resolvePath,
  interpolatePath,
  listOperationsIn,
} from "@typespec/compiler";
import { resolveVersions } from "@typespec/versioning";

export async function $onEmit(context: EmitContext) {
  const globalNamespace = context.program.getGlobalNamespaceType();
  const topLevelNamespaces = Array.from(globalNamespace.namespaces.values());

  if (topLevelNamespaces.length === 0) {
    // No namespaces defined - emit single global file for operations at root level
    const operations = listOperationsIn(globalNamespace);
    const operationsList =
      operations.length > 0
        ? `Operations found:\n${operations.map((op) => `- ${op.name}`).join("\n")}\n`
        : "No operations found\n";

    await emitFile(context.program, {
      path: resolvePath(context.emitterOutputDir, "output.txt"),
      content: `Global operations:\n${operationsList}`,
    });
    return;
  }

  // Iterate through all top-level namespaces (excluding the global TypeSpec namespace)
  for (const namespace of topLevelNamespaces) {
    // Skip the global TypeSpec namespace
    if (namespace.name === "TypeSpec") {
      continue;
    }
    const versions = resolveVersions(context.program, namespace);

    // Check if this namespace is actually versioned by looking at the first version's rootVersion
    const isVersioned =
      versions.length > 0 && versions[0].rootVersion !== undefined;

    if (!isVersioned) {
      // No versioning - emit single file with operations
      const operations = listOperationsIn(namespace);
      const operationsList =
        operations.length > 0
          ? `Operations found:\n${operations.map((op) => `- ${op.name}`).join("\n")}\n`
          : "No operations found\n";

      // If there's only one namespace, emit as output.txt, otherwise use namespace name
      const fileName =
        topLevelNamespaces.filter((ns) => ns.name !== "TypeSpec").length === 1
          ? "output.txt"
          : `${namespace.name}.output.txt`;

      await emitFile(context.program, {
        path: resolvePath(context.emitterOutputDir, fileName),
        content: operationsList,
      });
    } else {
      // Versioned namespace - emit one file per version
      for (const version of versions) {
        const versionName = version.rootVersion!.name;
        const outputPath = interpolatePath(
          resolvePath(
            context.emitterOutputDir,
            `${namespace.name}.{version}.output.txt`
          ),
          { version: versionName }
        );

        // Get operations for this specific version
        const operations = listOperationsIn(namespace);
        const operationsList =
          operations.length > 0
            ? `Operations found:\n${operations.map((op) => `- ${op.name}`).join("\n")}\n`
            : "No operations found\n";

        await emitFile(context.program, {
          path: outputPath,
          content: `Namespace: ${namespace.name}\nVersion: ${versionName}\n${operationsList}`,
        });
      }
    }
  }
}
