<template>
  <div
    v-show="node.visible !== false"
    class="u-tree-select__list-item"
    :class="[`u-tree-select__indent-level-${Math.min(level, 8)}`]"
  >
    <div
      class="u-tree-select__option"
      :class="{
        'u-tree-select__option--disabled': node.disabled,
        'u-tree-select__option--selected': !multiple && selected,
        'u-tree-select__option--highlight': highlight
      }"
      @mouseenter="highlight = true"
      @mouseleave="highlight = false"
    >
      <div
        v-if="isBranch"
        class="u-tree-select__option-arrow-container"
        @mousedown.prevent.stop="toggleExpand"
      >
        <svg
          class="u-tree-select__option-arrow"
          :class="{ 'u-tree-select__option-arrow--rotated': expanded }"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 292.362 292.362"
        >
          <path :d="arrowPath" />
        </svg>
      </div>
      <div v-else-if="hasBranchNodes" class="u-tree-select__option-arrow-placeholder">&nbsp;</div>

      <div class="u-tree-select__label-container" @mousedown.prevent="onLabelClick">
        <div v-if="multiple" class="u-tree-select__checkbox-container">
          <span
            class="u-tree-select__checkbox"
            :class="{
              'u-tree-select__checkbox--checked': node.checked && !node.indeterminate,
              'u-tree-select__checkbox--indeterminate': node.indeterminate,
              'u-tree-select__checkbox--unchecked': !node.checked && !node.indeterminate,
              'u-tree-select__checkbox--disabled': node.disabled
            }"
          >
            <span class="u-tree-select__check-mark" />
            <span class="u-tree-select__minus-mark" />
          </span>
        </div>
        <label class="u-tree-select__label">{{ node.label }}</label>
      </div>
    </div>

    <div v-if="isBranch && expanded" class="u-tree-select__list">
      <u-tree-select-option
        v-for="(child, childIndex) in node.children"
        :key="childKey(child, childIndex)"
        :node="child"
        :index="childIndex"
        :level="level + 1"
        :multiple="multiple"
        :selected-keys="selectedKeys"
        :expanded-map="expandedMap"
        :has-branch-nodes="hasBranchNodes"
        @toggle-expand="$emit('toggle-expand', $event)"
        @select="$emit('select', $event)"
        @check="$emit('check', $event)"
      />
    </div>
  </div>
</template>

<script>
import { ARROW_PATH } from './icons'
import { nodeKey } from './utils'

export default {
  name: 'UTreeSelectOption',
  props: {
    node: { type: Object, required: true },
    index: { type: Number, default: 0 },
    level: { type: Number, default: 0 },
    multiple: { type: Boolean, default: false },
    selectedKeys: { type: Array, default: () => [] },
    expandedMap: { type: Object, default: () => ({}) },
    hasBranchNodes: { type: Boolean, default: true }
  },
  data() {
    return { highlight: false, arrowPath: ARROW_PATH }
  },
  computed: {
    isBranch() {
      return !!(this.node.children && this.node.children.length)
    },
    expanded() {
      return !!this.expandedMap[String(this.node.value)]
    },
    selected() {
      return this.selectedKeys.some(k => String(k) === String(this.node.value))
    }
  },
  methods: {
    childKey(child, childIndex) {
      return nodeKey(child && child.value, this.level + 1, childIndex)
    },
    toggleExpand() {
      if (!this.isBranch || this.node.disabled) return
      this.$emit('toggle-expand', this.node)
    },
    onLabelClick() {
      if (this.node.disabled) return
      if (this.multiple) {
        this.$emit('check', { node: this.node, checked: !this.node.checked })
        return
      }
      this.$emit('select', this.node)
    }
  }
}
</script>
