module.exports = (request, options) => {
  if (request.startsWith(".") && request.endsWith(".js")) {
    const base = request.slice(0, -3);

    for (const candidate of [
      `${base}.ts`,
      `${base}.tsx`,
      request,
    ]) {
      try {
        return options.defaultResolver(candidate, options);
      } catch (error) {
        if (candidate === request) {
          throw error;
        }
      }
    }
  }

  return options.defaultResolver(request, options);
};
