export function cloneNodes(list) {
  return (list || []).map(item => ({
    label: item.label,
    value: item.value,
    disabled: !!item.disabled,
    checked: false,
    indeterminate: false,
    visible: true,
    children: item.children && item.children.length
      ? cloneNodes(item.children)
      : null
  }))
}

export function buildFlatMap(list) {
  const map = {}
  const walk = (nodes) => {
    ;(nodes || []).forEach(item => {
      if (!item) return
      map[String(item.value)] = { value: item.value, label: item.label }
      if (item.children && item.children.length) walk(item.children)
    })
  }
  walk(list)
  return map
}

export function collectExpandAll(nodes) {
  const map = {}
  const walk = (list) => {
    ;(list || []).forEach(n => {
      if (n.children && n.children.length) {
        map[String(n.value)] = true
        walk(n.children)
      }
    })
  }
  walk(nodes)
  return map
}

export function hasBranchNodes(nodes) {
  return (nodes || []).some(n => n.children && n.children.length > 0)
}

export function nodeKey(value, level, index) {
  if (value !== undefined && value !== null && value !== '') return String(value)
  return `__empty_${level}_${index}`
}

export function countVisibleNodes(nodes) {
  let count = 0
  const walk = (list) => {
    ;(list || []).forEach(n => {
      if (n.visible !== false) {
        count += 1
        if (n.children) walk(n.children)
      }
    })
  }
  walk(nodes)
  return count
}

export function findNode(nodes, value) {
  for (const n of (nodes || [])) {
    if (String(n.value) === String(value)) return n
    if (n.children && n.children.length) {
      const hit = findNode(n.children, value)
      if (hit) return hit
    }
  }
  return null
}

export function collectCheckedKeys(nodes, result = []) {
  ;(nodes || []).forEach(n => {
    if (n.checked) result.push(n.value)
    if (n.children && n.children.length) collectCheckedKeys(n.children, result)
  })
  return result
}

export function bubbleIndeterminate(set, nodes) {
  ;(nodes || []).forEach(n => {
    if (!n.children || !n.children.length) return
    bubbleIndeterminate(set, n.children)
    const allChecked = n.children.every(c => c.checked)
    const someChecked = n.children.some(c => c.checked || c.indeterminate)
    if (allChecked) {
      set(n, 'checked', true)
      set(n, 'indeterminate', false)
    } else if (someChecked) {
      set(n, 'checked', false)
      set(n, 'indeterminate', true)
    } else {
      set(n, 'checked', false)
      set(n, 'indeterminate', false)
    }
  })
}

export function setNodeChecked(set, node, checked) {
  set(node, 'checked', checked)
  set(node, 'indeterminate', false)
  if (node.children && node.children.length) {
    node.children.forEach(child => setNodeChecked(set, child, checked))
  }
}

export function setAllChecked(set, nodes, checked) {
  ;(nodes || []).forEach(n => {
    set(n, 'checked', checked)
    set(n, 'indeterminate', false)
    if (n.children) setAllChecked(set, n.children, checked)
  })
}

export function applyFilter(set, nodes, keyword, expandedMap) {
  const kw = String(keyword || '').trim().toLowerCase()
  if (!kw) {
    const reset = (list) => {
      ;(list || []).forEach(n => {
        set(n, 'visible', true)
        if (n.children) reset(n.children)
      })
    }
    reset(nodes)
    return { expandMap: expandedMap }
  }
  const expandMap = { ...expandedMap }
  const filterWalk = (list) => {
    let anyVisible = false
    ;(list || []).forEach(n => {
      const selfMatch = String(n.label || '').toLowerCase().indexOf(kw) > -1
      const childVisible = n.children && n.children.length ? filterWalk(n.children) : false
      const visible = selfMatch || childVisible
      set(n, 'visible', visible)
      if (visible && childVisible) expandMap[String(n.value)] = true
      if (visible) anyVisible = true
    })
    return anyVisible
  }
  filterWalk(nodes)
  return { expandMap }
}

export function syncCheckedFromValue(set, nodes, selectedKeys) {
  const keySet = {}
  ;(selectedKeys || []).forEach(k => { keySet[String(k)] = true })
  const walk = (list) => {
    ;(list || []).forEach(n => {
      set(n, 'checked', !!keySet[String(n.value)])
      set(n, 'indeterminate', false)
      if (n.children && n.children.length) walk(n.children)
    })
  }
  walk(nodes)
  bubbleIndeterminate(set, nodes)
}
