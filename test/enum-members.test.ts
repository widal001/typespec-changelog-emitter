/** Tests logging changes to `EnumMember` with the following decorators:
 * - @Versioning.added
 * - @Versioning.removed
 * - @Versioning.renamedFrom
 * - @Versioning.typeChangedFrom
 */

import { it, describe } from "vitest";
import { emitAndValidate } from "./tester.js";

// #########################################################
// # Added
// #########################################################

describe("Enum members - Log @added()", () => {
  it("should log when an enum member is added", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        enum Status {
          active,
          @added(Versions.v2)
          inactive,
        }
      }
    `;

    await emitAndValidate(code, {
      Status: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Added `inactive` member"],
        },
      ],
    });
  });

  it("should log multiple enum members added in the same version", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        enum Priority {
          low,
          @added(Versions.v2)
          medium,
          @added(Versions.v2)
          high,
        }
      }
    `;

    await emitAndValidate(code, {
      Priority: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Added `medium` member", "Added `high` member"],
        },
      ],
    });
  });

  it("should log enum members added across multiple versions", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
          v3,
        }

        @added(Versions.v1)
        enum Category {
          personal,
          @added(Versions.v2)
          work,
          @added(Versions.v3)
          education,
        }
      }
    `;

    await emitAndValidate(code, {
      Category: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Added `work` member"],
        },
        {
          version: "v3",
          changes: ["Added `education` member"],
        },
      ],
    });
  });
});

// #########################################################
// # Removed
// #########################################################

describe("Enum members - Log @removed()", () => {
  it("should log when an enum member is removed", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        enum Status {
          active,
          @removed(Versions.v2)
          inactive,
        }
      }
    `;

    await emitAndValidate(code, {
      Status: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Removed `inactive` member"],
        },
      ],
    });
  });

  it("should log multiple enum members removed in the same version", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        enum Priority {
          low,
          @removed(Versions.v2)
          medium,
          @removed(Versions.v2)
          high,
        }
      }
    `;

    await emitAndValidate(code, {
      Priority: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Removed `medium` member", "Removed `high` member"],
        },
      ],
    });
  });
});

// #########################################################
// # Renamed
// #########################################################

describe.skip("Enum members - Log @renamedFrom()", () => {
  it("should log when an enum member is renamed", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        enum Status {
          active,
          @renamedFrom(Versions.v2, "disabled")
          inactive,
        }
      }
    `;

    await emitAndValidate(code, {
      Status: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Renamed `disabled` member to `inactive`"],
        },
      ],
    });
  });

  it("should log multiple renamings of the same enum member", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
          v3,
        }

        @added(Versions.v1)
        enum Priority {
          low,
          @renamedFrom(Versions.v2, "normal")
          @renamedFrom(Versions.v3, "standard")
          medium,
        }
      }
    `;

    await emitAndValidate(code, {
      Priority: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Renamed `normal` member to `standard`"],
        },
        {
          version: "v3",
          changes: ["Renamed `standard` member to `medium`"],
        },
      ],
    });
  });
});

// #########################################################
// # Type Changed
// #########################################################

describe.skip("Enum members - Log @typeChangedFrom()", () => {
  it("should log when an enum member type is changed", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        enum Status {
          @typeChangedFrom(Versions.v2, "string")
          active: "active",
        }
      }
    `;

    await emitAndValidate(code, {
      Status: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: [
            "Type changed from `string` to `string` for `active` member",
          ],
        },
      ],
    });
  });

  it("should log multiple type changes to the same enum member", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
          v3,
        }

        @added(Versions.v1)
        enum Priority {
          @typeChangedFrom(Versions.v2, "int32")
          @typeChangedFrom(Versions.v3, "string")
          low: 1,
        }
      }
    `;

    await emitAndValidate(code, {
      Priority: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Type changed from `int32` to `string` for `low` member"],
        },
        {
          version: "v3",
          changes: ["Type changed from `string` to `int32` for `low` member"],
        },
      ],
    });
  });
});
