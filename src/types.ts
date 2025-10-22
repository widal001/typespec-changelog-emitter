export interface ChangelogEntry {
  version: string;
  changes: string[];
}

export interface Changelog {
  [schemaName: string]: ChangelogEntry[];
}
