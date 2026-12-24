// Lets tests import the worker's TypeScript files, which import each other without a ".ts" ending
// (Cloudflare's bundler adds it; Node does not).
export async function resolve(specifier, context, next) {
  if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\.([cm]?[jt]s|json)$/.test(specifier) && context.parentURL?.endsWith(".ts")) {
    return next(specifier + ".ts", context);
  }
  return next(specifier, context);
}
