export const buildCategoryTree = (categories, parentId = null) => {
  return categories
    .filter((category) => (category.parentId ?? null) === parentId)
    .sort((first, second) => (first.label || '').localeCompare(second.label || '', 'fr'))
    .map((category) => ({
      ...category,
      children: buildCategoryTree(categories, category.id),
    }));
};

export const flattenCategoryTree = (
  nodes,
  parentId = null,
  depth = 0,
  path = []
) =>
  nodes.flatMap((node) => {
    const currentPath = [...path, node.label];
    const current = {
      id: node.id,
      label: node.label,
      parentId,
      depth,
      path: currentPath.join(' -> '),
      childrenCount: node.children?.length || 0,
      isLeaf: !node.children || node.children.length === 0,
    };

    return [
      current,
      ...flattenCategoryTree(node.children || [], node.id, depth + 1, currentPath),
    ];
  });

export const findCategoryNodeById = (nodes, id) => {
  for (const node of nodes) {
    if (node.id === id) {
      return node;
    }

    if (node.children) {
      const childMatch = findCategoryNodeById(node.children, id);
      if (childMatch) {
        return childMatch;
      }
    }
  }

  return null;
};

export const collectDescendantIds = (node, ids) => {
  if (node.children) {
    node.children.forEach((child) => {
      ids.add(child.id);
      collectDescendantIds(child, ids);
    });
  }
};

export const filterCategoryTree = (nodes, metaById, query, viewMode) =>
  nodes.reduce((accumulator, node) => {
    const meta = metaById.get(node.id);
    if (!meta) {
      return accumulator;
    }

    const filteredChildren = filterCategoryTree(
      node.children || [],
      metaById,
      query,
      viewMode
    );
    const matchesSearch =
      query.length === 0 ||
      meta.label.toLowerCase().includes(query) ||
      meta.path.toLowerCase().includes(query);
    const matchesMode =
      viewMode === 'all' ||
      (viewMode === 'roots' && meta.depth === 0) ||
      (viewMode === 'leaves' && meta.isLeaf);

    if ((matchesSearch && matchesMode) || filteredChildren.length > 0) {
      accumulator.push({
        ...node,
        children: filteredChildren,
      });
    }

    return accumulator;
  }, []);
