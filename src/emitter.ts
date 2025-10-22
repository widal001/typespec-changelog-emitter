import {
  EmitContext,
  emitFile,
  resolvePath,
  Model,
  ModelProperty,
  Namespace,
  Enum,
  EnumMember,
} from "@typespec/compiler";
import {
  resolveVersions,
  getAddedOnVersions,
  getRemovedOnVersions,
  getAllVersions,
} from "@typespec/versioning";

interface ChangelogEntry {
  version: string;
  changes: string[];
}

interface Changelog {
  [schemaName: string]: ChangelogEntry[];
}

// #########################################################
// # Helper Functions
// #########################################################

/**
 * Get or create a changelog entry for a specific version
 */
function getOrCreateEntry(
  changelog: ChangelogEntry[],
  versionName: string
): ChangelogEntry {
  let entry = changelog.find((e) => e.version === versionName);
  if (!entry) {
    entry = {
      version: versionName,
      changes: [],
    };
    changelog.push(entry);
  }
  return entry;
}

/**
 * Process model additions
 */
function processModelAdditions(
  context: EmitContext,
  model: Model,
  allVersions: any[],
  modelChangelog: ChangelogEntry[]
): void {
  const modelAddedVersions = getAddedOnVersions(context.program, model);

  if (modelAddedVersions && modelAddedVersions.length > 0) {
    for (const version of modelAddedVersions) {
      const entry = getOrCreateEntry(modelChangelog, version.name);
      entry.changes.push("Schema created");
    }
  } else {
    // If no explicit @added, assume it was created in the first version
    const firstVersion = allVersions[0];
    if (firstVersion) {
      const entry = getOrCreateEntry(modelChangelog, firstVersion.name);
      entry.changes.push("Schema created");
    }
  }
}

/**
 * Process model removals
 */
function processModelRemovals(
  context: EmitContext,
  model: Model,
  modelChangelog: ChangelogEntry[]
): void {
  const modelRemovedVersions = getRemovedOnVersions(context.program, model);
  if (modelRemovedVersions && modelRemovedVersions.length > 0) {
    for (const version of modelRemovedVersions) {
      const entry = getOrCreateEntry(modelChangelog, version.name);
      entry.changes.push("Removed schema");
    }
  }
}

/**
 * Process model property additions
 */
function processModelPropertyAdditions(
  context: EmitContext,
  property: ModelProperty,
  modelChangelog: ChangelogEntry[]
): void {
  const propertyAddedVersions = getAddedOnVersions(context.program, property);
  if (propertyAddedVersions && propertyAddedVersions.length > 0) {
    for (const version of propertyAddedVersions) {
      const entry = getOrCreateEntry(modelChangelog, version.name);
      entry.changes.push(`Added \`${property.name}\` field`);
    }
  }
}

/**
 * Process model property removals
 */
function processModelPropertyRemovals(
  context: EmitContext,
  property: ModelProperty,
  modelChangelog: ChangelogEntry[]
): void {
  const propertyRemovedVersions = getRemovedOnVersions(
    context.program,
    property
  );
  if (propertyRemovedVersions && propertyRemovedVersions.length > 0) {
    for (const version of propertyRemovedVersions) {
      const entry = getOrCreateEntry(modelChangelog, version.name);
      entry.changes.push(`Removed \`${property.name}\` field`);
    }
  }
}

/**
 * Process model property made required changes
 */
function processModelPropertyMadeRequired(
  context: EmitContext,
  property: ModelProperty,
  modelChangelog: ChangelogEntry[]
): void {
  const propertyDecorators = property.decorators;
  if (propertyDecorators) {
    for (const decorator of propertyDecorators) {
      if (decorator.decorator.name === "$madeRequired") {
        const versionArg = decorator.args[0];
        if (
          versionArg &&
          versionArg.value &&
          "name" in versionArg.value &&
          typeof versionArg.value.name === "string"
        ) {
          const versionName = versionArg.value.name;
          const entry = getOrCreateEntry(modelChangelog, versionName);
          entry.changes.push(`Made \`${property.name}\` field required`);
        }
      }
    }
  }
}

/**
 * Process model property made optional changes
 */
function processModelPropertyMadeOptional(
  context: EmitContext,
  property: ModelProperty,
  modelChangelog: ChangelogEntry[]
): void {
  const propertyDecorators = property.decorators;
  if (propertyDecorators) {
    for (const decorator of propertyDecorators) {
      if (decorator.decorator.name === "$madeOptional") {
        const versionArg = decorator.args[0];
        if (
          versionArg &&
          versionArg.value &&
          "name" in versionArg.value &&
          typeof versionArg.value.name === "string"
        ) {
          const versionName = versionArg.value.name;
          const entry = getOrCreateEntry(modelChangelog, versionName);
          entry.changes.push(`Made \`${property.name}\` field optional`);
        }
      }
    }
  }
}

/**
 * Process enum additions
 */
function processEnumAdditions(
  context: EmitContext,
  enumType: Enum,
  allVersions: any[],
  enumChangelog: ChangelogEntry[]
): void {
  const enumAddedVersions = getAddedOnVersions(context.program, enumType);

  if (enumAddedVersions && enumAddedVersions.length > 0) {
    for (const version of enumAddedVersions) {
      const entry = getOrCreateEntry(enumChangelog, version.name);
      entry.changes.push("Schema created");
    }
  } else {
    // If no explicit @added, assume it was created in the first version
    const firstVersion = allVersions[0];
    if (firstVersion) {
      const entry = getOrCreateEntry(enumChangelog, firstVersion.name);
      entry.changes.push("Schema created");
    }
  }
}

/**
 * Process enum removals
 */
function processEnumRemovals(
  context: EmitContext,
  enumType: Enum,
  enumChangelog: ChangelogEntry[]
): void {
  const enumRemovedVersions = getRemovedOnVersions(context.program, enumType);
  if (enumRemovedVersions && enumRemovedVersions.length > 0) {
    for (const version of enumRemovedVersions) {
      const entry = getOrCreateEntry(enumChangelog, version.name);
      entry.changes.push("Removed schema");
    }
  }
}

/**
 * Process enum member additions
 */
function processEnumMemberAdditions(
  context: EmitContext,
  member: EnumMember,
  enumChangelog: ChangelogEntry[]
): void {
  const memberAddedVersions = getAddedOnVersions(context.program, member);
  if (memberAddedVersions && memberAddedVersions.length > 0) {
    for (const version of memberAddedVersions) {
      const entry = getOrCreateEntry(enumChangelog, version.name);
      entry.changes.push(`Added \`${member.name}\` member`);
    }
  }
}

/**
 * Process enum member removals
 */
function processEnumMemberRemovals(
  context: EmitContext,
  member: EnumMember,
  enumChangelog: ChangelogEntry[]
): void {
  const memberRemovedVersions = getRemovedOnVersions(context.program, member);
  if (memberRemovedVersions && memberRemovedVersions.length > 0) {
    for (const version of memberRemovedVersions) {
      const entry = getOrCreateEntry(enumChangelog, version.name);
      entry.changes.push(`Removed \`${member.name}\` member`);
    }
  }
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

  // Process models
  const models = Array.from(namespace.models.values()) as Model[];
  for (const model of models) {
    const modelName = model.name;
    const modelChangelog: ChangelogEntry[] = [];

    // Process model-level changes
    processModelAdditions(context, model, allVersions, modelChangelog);
    processModelRemovals(context, model, modelChangelog);

    // Process model properties
    const properties = Array.from(model.properties.values()) as ModelProperty[];
    for (const property of properties) {
      processModelPropertyAdditions(context, property, modelChangelog);
      processModelPropertyRemovals(context, property, modelChangelog);
      processModelPropertyMadeRequired(context, property, modelChangelog);
      processModelPropertyMadeOptional(context, property, modelChangelog);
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

  // Process enums (excluding Versions enum)
  const enums = Array.from(namespace.enums.values()) as Enum[];
  for (const enumType of enums) {
    // Skip the Versions enum
    if (enumType.name === "Versions") {
      continue;
    }

    const enumName = enumType.name;
    const enumChangelog: ChangelogEntry[] = [];

    // Process enum-level changes
    processEnumAdditions(context, enumType, allVersions, enumChangelog);
    processEnumRemovals(context, enumType, enumChangelog);

    // Process enum members
    const members = Array.from(enumType.members.values()) as EnumMember[];
    for (const member of members) {
      processEnumMemberAdditions(context, member, enumChangelog);
      processEnumMemberRemovals(context, member, enumChangelog);
    }

    // Only include enums that have changes
    if (enumChangelog.length > 0) {
      // Sort by version index to maintain order
      enumChangelog.sort((a, b) => {
        const versionA = allVersions.find((v) => v.name === a.version);
        const versionB = allVersions.find((v) => v.name === b.version);
        return (versionA?.index || 0) - (versionB?.index || 0);
      });

      changelog[enumName] = enumChangelog;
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
