import {
  EmitContext,
  emitFile,
  resolvePath,
  Model,
  ModelProperty,
  Namespace,
} from "@typespec/compiler";
import {
  resolveVersions,
  getAddedOnVersions,
  getRemovedOnVersions,
  getRenamedFrom,
  getAllVersions,
} from "@typespec/versioning";

interface ChangelogEntry {
  version: string;
  changes: string[];
}

interface Changelog {
  [modelName: string]: ChangelogEntry[];
}

function generateChangelog(
  context: EmitContext,
  namespace: Namespace
): Changelog {
  const changelog: Changelog = {};
  const allVersions = getAllVersions(context.program, namespace);

  if (!allVersions) {
    return changelog;
  }

  // Get all models in the namespace
  const models = Array.from(namespace.models.values()) as Model[];

  for (const model of models) {
    const modelName = model.name;
    const modelChangelog: ChangelogEntry[] = [];

    // Check when the model itself was added
    const modelAddedVersions = getAddedOnVersions(context.program, model);

    // If model has explicit @added decorator, use that
    if (modelAddedVersions && modelAddedVersions.length > 0) {
      for (const version of modelAddedVersions) {
        modelChangelog.push({
          version: version.name,
          changes: ["Schema created"],
        });
      }
    } else {
      // If no explicit @added, assume it was created in the first version
      const firstVersion = allVersions[0];
      if (firstVersion) {
        modelChangelog.push({
          version: firstVersion.name,
          changes: ["Schema created"],
        });
      }
    }

    // Check for model removal
    const modelRemovedVersions = getRemovedOnVersions(context.program, model);
    if (modelRemovedVersions && modelRemovedVersions.length > 0) {
      for (const version of modelRemovedVersions) {
        let existingEntry = modelChangelog.find(
          (entry) => entry.version === version.name
        );
        if (!existingEntry) {
          existingEntry = {
            version: version.name,
            changes: [],
          };
          modelChangelog.push(existingEntry);
        }
        existingEntry.changes.push("Removed schema");
      }
    }

    // Check for model renames
    const renamedFrom = getRenamedFrom(context.program, model);
    if (renamedFrom && renamedFrom.length > 0) {
      // Sort renames by version index to process them in order
      const sortedRenames = [...renamedFrom].sort(
        (a, b) => a.version.index - b.version.index
      );

      for (let i = 0; i < sortedRenames.length; i++) {
        const rename = sortedRenames[i];
        let existingEntry = modelChangelog.find(
          (entry) => entry.version === rename.version.name
        );
        if (!existingEntry) {
          existingEntry = {
            version: rename.version.name,
            changes: [],
          };
          modelChangelog.push(existingEntry);
        }

        // For multiple renames, we need to track the chain
        // The first rename shows the original name, subsequent ones show the previous target
        let fromName = rename.oldName;
        let toName = modelName;

        if (i > 0) {
          // Use the previous rename's target as the source for this rename
          fromName = sortedRenames[i - 1].oldName;
        }

        // For the last rename, use the current model name
        // For earlier renames, use the next rename's old name
        if (i < sortedRenames.length - 1) {
          toName = sortedRenames[i + 1].oldName;
        }

        existingEntry.changes.push(
          `Renamed schema from \`${fromName}\` to \`${toName}\``
        );
      }
    }

    // Check properties for additions and changes
    const properties = Array.from(model.properties.values()) as ModelProperty[];
    for (const property of properties) {
      // Check for property additions
      const propertyAddedVersions = getAddedOnVersions(
        context.program,
        property
      );
      if (propertyAddedVersions && propertyAddedVersions.length > 0) {
        for (const version of propertyAddedVersions) {
          let existingEntry = modelChangelog.find(
            (entry) => entry.version === version.name
          );
          if (!existingEntry) {
            existingEntry = {
              version: version.name,
              changes: [],
            };
            modelChangelog.push(existingEntry);
          }
          existingEntry.changes.push(`Added \`${property.name}\` field`);
        }
      }

      // Check for made required/optional by looking at property decorators
      // We need to check if the property has @madeRequired decorator
      const propertyDecorators = property.decorators;
      if (propertyDecorators) {
        for (const decorator of propertyDecorators) {
          if (decorator.decorator.name === "madeRequired") {
            // Find the version from the decorator arguments
            const versionArg = decorator.args[0];
            if (
              versionArg &&
              versionArg.value &&
              "name" in versionArg.value &&
              typeof versionArg.value.name === "string"
            ) {
              const versionName = versionArg.value.name;
              let existingEntry = modelChangelog.find(
                (entry) => entry.version === versionName
              );
              if (!existingEntry) {
                existingEntry = {
                  version: versionName,
                  changes: [],
                };
                modelChangelog.push(existingEntry);
              }
              if (existingEntry) {
                existingEntry.changes.push(
                  `Made \`${property.name}\` field required`
                );
              }
            }
          }
        }
      }
    }

    // Only include models that have changes
    if (modelChangelog.length > 0) {
      // Sort by version index to maintain order
      modelChangelog.sort((a, b) => {
        const versionA = allVersions.find((v) => v.name === a.version);
        const versionB = allVersions.find((v) => v.name === b.version);
        return (versionA?.index || 0) - (versionB?.index || 0);
      });

      changelog[modelName] = modelChangelog;
    }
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

    const versions = resolveVersions(context.program, namespace);

    // Check if this namespace is actually versioned by looking at the first version's rootVersion
    const isVersioned =
      versions.length > 0 && versions[0].rootVersion !== undefined;

    // Generate and emit changelog for any namespace with models
    const changelog = generateChangelog(context, namespace);
    await emitFile(context.program, {
      path: resolvePath(context.emitterOutputDir, "changelog.json"),
      content: JSON.stringify(changelog, null, 2),
    });
  }
}
