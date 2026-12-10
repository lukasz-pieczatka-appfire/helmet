import {
  guardOptions,
  resetWarnedMessagesForTesting,
  OptionGuard,
} from "../middlewares/option-guards";

describe("guardOptions", () => {
  const guards: OptionGuard[] = [
    { key: "oldKey", level: "throw", message: "Test: oldKey removed" },
    { key: "badCase", level: "warn", message: "Test: use goodCase" },
  ];

  let warn: jest.SpyInstance;

  beforeEach(() => {
    resetWarnedMessagesForTesting();
    warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it("throws for a throw-level key, every time", () => {
    expect(() => guardOptions({ oldKey: 1 }, guards)).toThrow(
      /^Test: oldKey removed$/
    );
    expect(() => guardOptions({ oldKey: 1 }, guards)).toThrow(
      /^Test: oldKey removed$/
    );
  });

  it("warns only once for a warn-level key", () => {
    guardOptions({ badCase: 1 }, guards);
    guardOptions({ badCase: 1 }, guards);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith("Test: use goodCase");
  });

  it("warns again after the test-only reset", () => {
    guardOptions({ badCase: 1 }, guards);
    resetWarnedMessagesForTesting();
    guardOptions({ badCase: 1 }, guards);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it("ignores unlisted keys, empty objects and null-prototype objects", () => {
    expect(() => guardOptions({ goodCase: 1 }, guards)).not.toThrow();
    expect(() => guardOptions({}, guards)).not.toThrow();
    expect(() => guardOptions(Object.create(null), guards)).not.toThrow();
    expect(warn).not.toHaveBeenCalled();
  });

  it("detects keys on null-prototype objects", () => {
    const options = Object.create(null);
    options.oldKey = 1;
    expect(() => guardOptions(options, guards)).toThrow();
  });

  it("ignores non-object options", () => {
    expect(() => guardOptions("x" as any, guards)).not.toThrow();
    expect(() => guardOptions(5 as any, guards)).not.toThrow();
    expect(() => guardOptions(null as any, guards)).not.toThrow();
    expect(warn).not.toHaveBeenCalled();
  });
});
