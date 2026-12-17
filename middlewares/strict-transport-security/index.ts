import { IncomingMessage, ServerResponse } from "http";
import { guardOptions } from "../option-guards.js";

const DEFAULT_MAX_AGE = 180 * 24 * 60 * 60;

export interface StrictTransportSecurityOptions {
  maxAge?: number;
  includeSubDomains?: boolean;
  preload?: boolean;
}

function parseMaxAge(value: number = DEFAULT_MAX_AGE): number {
  if (value >= 0 && Number.isFinite(value)) {
    return Math.floor(value);
  } else {
    throw new Error(
      `Strict-Transport-Security: ${JSON.stringify(
        value
      )} is not a valid value for maxAge. Please choose a positive integer.`
    );
  }
}

function getHeaderValueFromOptions(
  options: Readonly<StrictTransportSecurityOptions>
): string {
  guardOptions(options, [
    {
      key: "maxage",
      level: "throw",
      message:
        "Strict-Transport-Security received an unsupported property, `maxage`. Did you mean to pass `maxAge`?",
    },
    {
      key: "includeSubdomains",
      level: "warn",
      message:
        'Strict-Transport-Security middleware should use `includeSubDomains` instead of `includeSubdomains`. (The correct one has an uppercase "D".)',
    },
    {
      key: "setIf",
      level: "warn",
      message:
        "Strict-Transport-Security middleware no longer supports the `setIf` parameter. See the documentation and <https://github.com/helmetjs/helmet/wiki/Conditionally-using-middleware> if you need help replicating this behavior.",
    },
  ]);

  const includeSubDomains =
    options.includeSubDomains === undefined ||
    Boolean(options.includeSubDomains);

  if (options.preload && !includeSubDomains) {
    throw new Error(
      "Strict-Transport-Security: `preload` cannot be used when `includeSubDomains` is false. The HSTS preload list requires `includeSubDomains`. Remove `includeSubDomains: false` or `preload: true`."
    );
  }

  const directives: string[] = [`max-age=${parseMaxAge(options.maxAge)}`];

  if (includeSubDomains) {
    directives.push("includeSubDomains");
  }

  if (options.preload) {
    directives.push("preload");
  }

  return directives.join("; ");
}

function strictTransportSecurity(
  options: Readonly<StrictTransportSecurityOptions> = {}
) {
  const headerValue = getHeaderValueFromOptions(options);

  return function strictTransportSecurityMiddleware(
    _req: IncomingMessage,
    res: ServerResponse,
    next: () => void
  ) {
    res.setHeader("Strict-Transport-Security", headerValue);
    next();
  };
}

export default strictTransportSecurity;
