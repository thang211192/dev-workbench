(() => {
  function tokenize(source, validate = true) {
    if (validate) JSON.parse(source);
    return source.match(/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],:]|[^\s{}\[\],:"]+/g);
  }

  function format(tokens, spaces) {
    if (!spaces) return tokens.join("");
    let depth = 0;
    return tokens.map((token, index) => {
      const previous = tokens[index - 1];
      const afterOpening = previous === "{" || previous === "[";
      const closing = token === "}" || token === "]";
      if (closing) depth--;
      const line = closing ? !afterOpening : afterOpening || previous === ",";
      const prefix = line ? "\n" + " ".repeat(Math.min(depth, 40) * spaces) : previous === ":" ? " " : "";
      if (token === "{" || token === "[") depth++;
      return prefix + token;
    }).join("");
  }

  function indexValues(tokens, limit = 2500) {
    const entries = [];
    const stack = [];
    let limited = false;
    let key = "";
    for (let index = 0; index < tokens.length; index++) {
      const token = tokens[index];
      const parent = stack.at(-1);
      if (token === "}" || token === "]") {
        const closed = stack.pop();
        if (closed.entry) closed.entry.end = index + 1;
        continue;
      }
      if (token === "," || token === ":") continue;
      if (tokens[index + 1] === ":") { key = JSON.parse(token); continue; }
      const path = parent ? parent.path === null || entries.length >= limit ? null :
        parent.path + "/" + (parent.array ? parent.next++ : key.replaceAll("~", "~0").replaceAll("/", "~1")) : "";
      const entry = entries.length < limit ? { path, start: index, end: index + 1, parent: parent?.entry } : null;
      if (entry) entries.push(entry);
      if (token === "{" || token === "[") stack.push({ path, entry, array: token === "[", next: 0 });
      if (!entry) limited = true;
    }
    return { entries, limited };
  }

  globalThis.devWorkbenchJsonEngine = Object.freeze({ tokenize, format, indexValues });
})();
