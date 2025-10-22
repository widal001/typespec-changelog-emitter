/** Tests tracking changes with the @Versioning.madeRequired and @Versioning.madeOptional decorator. */

import { it, describe } from "vitest";
import { emitAndValidate } from "./tester.js";

// #########################################################
// # Added
// #########################################################

describe.skip("Props - Log @added()", () => {
  it("Should log when a field is added", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        model User {
          id: string;
          @added(Versions.v2)
          name: string;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Added `name` field"],
        },
      ],
    });
  });

  it("Should log multiple additions in the same version", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        model User {
          id: string;
          @added(Versions.v2)
          name: string;
          @added(Versions.v2)
          age: int32;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Added `name` field", "Added `age` field"],
        },
      ],
    });
  });
});

// #########################################################
// # Removed
// #########################################################

describe.skip("Props - Log @removed()", () => {
  it("Should log when a field is removed", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        model User {
          id: string;
          @removed(Versions.v2)
          name: string;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Removed `name` field"],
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
        model User {
          id: string;
          @removed(Versions.v2)
          name: string;
          @removed(Versions.v2)
          age: int32;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Removed `name` field", "Removed `age` field"],
        },
      ],
    });
  });
});

// #########################################################
// # Made required
// #########################################################

describe.skip("Props - Log @madeRequired()", () => {
  it("Should log when a field is made required", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        model User {
          id: string;
          @madeRequired(Versions.v2)
          name: string;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Made `name` field required"],
        },
      ],
    });
  });
});

// #########################################################
// # Made optional
// #########################################################

describe.skip("Props - Log @madeOptional()", () => {
  it("Should log when a field is made optional", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        model User {
          id: string;
          @madeOptional(Versions.v2)
          name?: string;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Made `name` field optional"],
        },
      ],
    });
  });
});

// #########################################################
// Changed type
// #########################################################

describe.skip("Props - Log @typeChangedFrom()", () => {
  it("Should log when a field type is changed", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
        }

        @added(Versions.v1)
        model User {
          id: string;
          @typeChangedFrom(Versions.v2, "string")
          name: int32;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Type changed from `string` to `int32`"],
        },
      ],
    });
  });

  it("Should log multiple type changes to the same property", async () => {
    const code = `
      @versioned(Versions)
      namespace Service {
        enum Versions {
          v1,
          v2,
          v3,
        }

        @added(Versions.v1)
        model User {
          id: string;
          @typeChangedFrom(Versions.v2, boolean)
          @typeChangedFrom(Versions.v3, integer)
          error: string;
        }
      }
    `;

    await emitAndValidate(code, {
      User: [
        {
          version: "v1",
          changes: ["Schema created"],
        },
        {
          version: "v2",
          changes: ["Type changed from `boolean` to `integer`"],
        },
        {
          version: "v3",
          changes: ["Type changed from `integer` to `string`"],
        },
      ],
    });
  });
});
