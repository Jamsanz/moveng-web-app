/* eslint-disable */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");
const vm = require("node:vm");

const projectRoot = path.resolve(__dirname, "..");
const sourcePath = path.join(projectRoot, "src/lib/union-fee.ts");

function loadUnionFee(api) {
  const source = fs.readFileSync(sourcePath, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;

  const module = { exports: {} };
  const sandbox = {
    module,
    exports: module.exports,
    require(request) {
      if (request === "./api") return { api };
      return require(request);
    },
  };

  vm.runInNewContext(compiled, sandbox, { filename: sourcePath });
  return module.exports;
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

test("estimates a regular trip terminal fee using the web api.get wrapper", async () => {
  const calls = [];
  const api = {
    async get(url, params) {
      calls.push({ url, params });
      return {
        success: true,
        data: [
          { _id: "terminal-1", name: "Jibowu Terminal", state: "Lagos", city: "Yaba", feeAmount: 1500 },
        ],
        message: "ok",
      };
    },
  };
  const { estimateUnionFee } = loadUnionFee(api);

  const fee = await estimateUnionFee({
    originState: "Lagos",
    originCity: "Yaba",
    originTerminal: " jibowu terminal ",
  });

  assert.equal(fee, 1500);
  assert.deepEqual(plain(calls), [
    { url: "/terminals", params: { state: "Lagos", city: "Yaba" } },
  ]);
});

test("estimates a carpool pickup terminal fee by terminal id", async () => {
  const calls = [];
  const api = {
    async get(url, params) {
      calls.push({ url, params });
      return {
        success: true,
        data: { _id: "terminal-2", name: "Berger", state: "FCT", city: "Abuja", feeAmount: 800 },
        message: "ok",
      };
    },
  };
  const { estimateUnionFee } = loadUnionFee(api);

  const fee = await estimateUnionFee({ pickupTerminalId: "terminal-2" });

  assert.equal(fee, 800);
  assert.deepEqual(plain(calls), [{ url: "/terminals/terminal-2" }]);
});

test("gets carpool terminal ids from string or populated pickup terminal objects", () => {
  const { getTripOriginForUnionFee } = loadUnionFee({ get: async () => ({ data: null }) });

  assert.deepEqual(
    plain(
      getTripOriginForUnionFee({
        providerType: "carpool",
        carpoolRoute: { origin: { state: "FCT", city: "Abuja" } },
        pickupPoint: { terminalId: "terminal-3" },
      }),
    ),
    { originState: "FCT", originCity: "Abuja", pickupTerminalId: "terminal-3" },
  );

  assert.deepEqual(
    plain(
      getTripOriginForUnionFee({
        providerType: "carpool",
        carpoolRoute: { origin: { state: "FCT", city: "Abuja" } },
        pickupPoint: { terminalId: { _id: "terminal-4" } },
      }),
    ),
    { originState: "FCT", originCity: "Abuja", pickupTerminalId: "terminal-4" },
  );
});
