const previewLimit = 200000;

function expand(template, match, input, limit) {
  const tokens = /\$([$&`']|\d{1,2}|<[^>]*>)/g;
  let result = "";
  let offset = 0;
  for (const token of template.matchAll(tokens)) {
    result += template.slice(offset, token.index);
    const key = token[1];
    let value = token[0];
    if (key === "$") value = "$";
    else if (key === "&") value = match[0];
    else if (key === "`") value = input.slice(0, match.index);
    else if (key === "'") value = input.slice(match.index + match[0].length);
    else if (key.startsWith("<") && match.groups) value = match.groups[key.slice(1, -1)] ?? "";
    else if (/^\d/.test(key)) {
      const group = Number(key);
      if (group > 0 && group < match.length) value = match[group] ?? "";
      else if (key.length === 2 && Number(key[0]) > 0 && Number(key[0]) < match.length) value = (match[Number(key[0])] ?? "") + key[1];
    }
    result += value.slice(0, Math.max(0, limit - result.length));
    if (result.length >= limit) return result.slice(0, limit);
    offset = token.index + token[0].length;
  }
  return (result + template.slice(offset)).slice(0, limit);
}

self.onmessage = ({ data: { pattern, flags, input, replacement } }) => {
  try {
    const regex = new RegExp(pattern, flags);
    const matches = [];
    let preview = "";
    let offset = 0;
    let detailBudget = 300000;
    const collecting = regex.global ? input.matchAll(regex) : [regex.exec(input)].filter(Boolean);
    for (const match of collecting) {
      const excerpt = value => {
        const limited = value?.slice(0, Math.min(detailBudget, 1000));
        detailBudget -= limited?.length ?? 0;
        return limited;
      };
      if (matches.length < 1000) {
        matches.push({ index: match.index, match: excerpt(match[0]), groups: match.slice(1, 101).map(excerpt),
          named: match.groups && Object.fromEntries(Object.entries(match.groups).slice(0, 100).map(([name, value]) => [name.slice(0, 100), excerpt(value)])) });
      }
      if (preview.length < previewLimit) {
        preview += input.slice(offset, match.index);
        preview += expand(replacement, match, input, Math.max(0, previewLimit - preview.length));
        offset = match.index + match[0].length;
      }
      if (matches.length === 1000 && preview.length >= previewLimit) break;
    }
    self.postMessage({ matches, preview: (preview + input.slice(offset)).slice(0, previewLimit) });
  } catch {
    self.postMessage(null);
  }
};
