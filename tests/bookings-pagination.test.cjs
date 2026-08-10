/* eslint-disable */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");
const vm = require("node:vm");

const projectRoot = path.resolve(__dirname, "..");
const sourcePath = path.join(projectRoot, "src/lib/bookings.ts");

function loadBookingsLib() {
  const source = fs.readFileSync(sourcePath, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;

  const module = { exports: {} };
  vm.runInNewContext(compiled, { module, exports: module.exports, require }, { filename: sourcePath });
  return module.exports;
}

test("flattens all fetched booking pages from the web API wrapper shape", () => {
  const { flattenBookingPages } = loadBookingsLib();

  const bookings = flattenBookingPages([
    {
      data: [{ _id: "booking-1" }],
      meta: { page: 1, hasNextPage: true },
    },
    {
      data: [{ _id: "booking-2" }, { _id: "booking-3" }],
      meta: { page: 2, hasNextPage: false },
    },
  ]);

  assert.deepEqual(bookings.map((booking) => booking._id), [
    "booking-1",
    "booking-2",
    "booking-3",
  ]);
});

test("extracts the next page number only when backend metadata says more pages exist", () => {
  const { getNextBookingsPageParam } = loadBookingsLib();

  assert.equal(
    getNextBookingsPageParam({ data: [], meta: { page: 1, hasNextPage: true } }),
    2,
  );
  assert.equal(
    getNextBookingsPageParam({ data: [], meta: { page: 2, hasNextPage: false } }),
    undefined,
  );
});
