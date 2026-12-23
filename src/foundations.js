// Postorder over prerequisite edges puts each dependency before its consumer.
export function ordered(items, roots = items.map((x) => x.id)) {
  const lookup = new Map(items.map((x) => [x.id, x]));
  const seen = new Set(),
    active = new Set(),
    out = [];
  function visit(id) {
    if (seen.has(id)) return;
    if (active.has(id)) throw Error("循环依赖 " + id);
    const item = lookup.get(id);
    if (!item) throw Error("前置知识缺失 " + id);
    active.add(id);
    item.requires.forEach(visit);
    active.delete(id);
    seen.add(id);
    out.push(item);
  }
  roots.forEach(visit);
  return out;
}
