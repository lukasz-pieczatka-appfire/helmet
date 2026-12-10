import { check } from "./helpers";
import xPoweredBy from "../middlewares/x-powered-by";
import { resetWarnedMessagesForTesting } from "../middlewares/option-guards";

describe("X-Powered-By middleware", () => {
  it("does nothing if the request was not set earlier in the stack", async () => {
    await check(xPoweredBy(), {
      "x-powered-by": null,
    });
  });

  it("removes the header if it was set earlier in the stack", async () => {
    await check(
      (req, res, next) => {
        res.setHeader("X-POWERED-BY", "should be destroyed");
        xPoweredBy()(req, res, next);
      },
      {
        "x-powered-by": null,
      }
    );
  });
});

describe("X-Powered-By removed option warnings", () => {
  let warn: jest.SpyInstance;

  beforeEach(() => {
    resetWarnedMessagesForTesting();
    warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it("warns once about the removed `setTo` option", () => {
    xPoweredBy({ setTo: "PHP 4.2.0" });
    xPoweredBy({ setTo: "PHP 4.2.0" });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "X-Powered-By middleware no longer supports the `setTo` parameter. See <https://github.com/helmetjs/helmet/wiki/How-to-set-a-custom-X%E2%80%93Powered%E2%80%93By-header> if you need help replicating this behavior."
    );
  });

  it("still removes the header when `setTo` is passed", async () => {
    await check(xPoweredBy({ setTo: "PHP 4.2.0" }), {
      "x-powered-by": null,
    });
  });

  it("does not warn for empty options", () => {
    xPoweredBy({});
    expect(warn).not.toHaveBeenCalled();
  });
});
