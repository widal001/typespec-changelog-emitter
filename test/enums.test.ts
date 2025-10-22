import { it, describe } from "vitest";
import { emitAndValidate } from "./tester.js";

// #########################################################
// # Added
// #########################################################

describe.skip("Enums - Log @added()", () => {
  it("Should exclude Versions from the changelog", async () => {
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
      ],
    });
  });

  it("Should log multiple enums in different versions", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
          v3,
        }

        @added(Versions.v1)
        enum Status {
          active,
          inactive,
        }

        @added(Versions.v2)
        enum Priority {
          low,
          medium,
          high,
        }

        @added(Versions.v3)
        enum Category {
          personal,
          work,
        }
      }
    `;

    await emitAndValidate(code, {
      Status: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
      ],
      Priority: [
        {
          version: "v2",
          changes: ["Schema created"],
        },
      ],
      Category: [
        {
          version: "v3",
          changes: ["Schema created"],
        },
      ],
    });
  });
});

// #########################################################
// # Removed
// #########################################################

describe.skip("Enums - Log @removed()", () => {
  it("Should log when an enum is removed", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        @removed(Versions.v2)
        enum Status {
          active,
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
          changes: ["Removed schema"],
        },
      ],
    });
  });

  it("Should log multiple removals in the same version", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        @removed(Versions.v2)
        enum Status {
          active,
          inactive,
        }

        @added(Versions.v1)
        @removed(Versions.v2)
        enum Priority {
          low,
          medium,
          high,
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
          changes: ["Removed schema"],
        },
      ],
      Priority: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Removed schema"],
        },
      ],
    });
  });
});

// #########################################################
// # Renamed
// #########################################################

describe.skip("Enums - Log @renamedFrom()", () => {
  it("Should log when an enum is renamed", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        @renamedFrom(Versions.v2, "UserStatus")
        enum Status {
          active,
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
          changes: ["Renamed schema from `UserStatus` to `Status`"],
        },
      ],
    });
  });

  it("Should log multiple renamings of the same enum", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
          v3,
        }

        @added(Versions.v1)
        @renamedFrom(Versions.v2, "UserStatus")
        @renamedFrom(Versions.v3, "AccountStatus")
        enum Status {
          active,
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
          changes: ["Renamed schema from `UserStatus` to `AccountStatus`"],
        },
        {
          version: "v3",
          changes: ["Renamed schema from `AccountStatus` to `Status`"],
        },
      ],
    });
  });
});
