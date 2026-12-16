import { z } from "zod";

const STEPS = Symbol("schema-expr steps");
const CODE = Symbol("schema-expr code");
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

export function code(value, source) {
  return { [CODE]: source, value };
}

function record(steps) {
  const target = function () {};
  return new Proxy(target, {
    get(_, prop) {
      if (prop === STEPS) return steps;
      if (typeof prop === "symbol" || prop === "then") return undefined;
      return record([...steps, { kind: "get", name: String(prop) }]);
    },
    apply(_, __, args) {
      return record([...steps, { kind: "call", args }]);
    },
  });
}

export const zx = record([]);

function stepsOf(expr) {
  return typeof expr === "function" ? expr[STEPS] : undefined;
}

function isCode(value) {
  return typeof value === "object" && value !== null && CODE in value;
}

function runtimeArg(arg) {
  if (stepsOf(arg)) return toZod(arg);
  if (isCode(arg)) return arg.value;
  if (Array.isArray(arg)) return arg.map(runtimeArg);
  if (arg && typeof arg === "object" && !(arg instanceof Date)) {
    return Object.fromEntries(
      Object.entries(arg).map(([k, v]) => [k, runtimeArg(v)])
    );
  }
  return arg;
}

export function toZod(expr) {
  const steps = stepsOf(expr);
  if (!steps) throw new Error("Not a schema expression");
  let receiver;
  let current = z;
  for (const step of steps) {
    if (step.kind === "get") {
      receiver = current;
      current = current[step.name.replace(/<.*>$/, "")];
    } else {
      current = current.apply(receiver, step.args.map(runtimeArg));
      receiver = undefined;
    }
  }
  return current;
}

export function printValue(value) {
  if (stepsOf(value)) return toSource(value);
  if (isCode(value)) return value[CODE];
  if (typeof value === "function") {
    throw new Error(
      `Wrap ${value.name || "functions"} in code() so it has a source form`
    );
  }
  if (value instanceof Date) return "new Date()";
  if (value === undefined) return "undefined";
  if (Array.isArray(value)) return `[${value.map(printValue).join(", ")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value).map(
      ([k, v]) =>
        `${IDENTIFIER.test(k) ? k : JSON.stringify(k)}: ${printValue(v)}`
    );
    return entries.length ? `{ ${entries.join(", ")} }` : "{}";
  }
  return JSON.stringify(value);
}

export function toSource(expr) {
  const steps = stepsOf(expr);
  if (!steps) throw new Error("Not a schema expression");
  return steps.reduce(
    (source, step) =>
      step.kind === "get"
        ? `${source}.${step.name}`
        : `${source}(${step.args.map(printValue).join(", ")})`,
    "z"
  );
}
