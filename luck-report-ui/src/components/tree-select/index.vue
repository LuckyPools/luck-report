<template>
  <div
    ref="root"
    class="u-tree-select"
    :class="{
      'u-tree-select--single': !multiple,
      'u-tree-select--multi': multiple,
      'u-tree-select--searchable': filterable,
      'u-tree-select--disabled': disabled,
      'u-tree-select--focused': focused,
      'u-tree-select--open': visible,
      'u-tree-select--open-below': visible,
      'u-tree-select--has-value': hasValue,
      'u-tree-select--loading': loading
    }"
  >
    <tree-select-control
      ref="control"
      :multiple="multiple"
      :filterable="filterable"
      :disabled="disabled"
      :clearable="clearable"
      :loading="loading"
      :open="visible"
      :focused="focused"
      :has-value="hasValue"
      :placeholder="placeholder"
      :display-label="displayLabel"
      :search-value="searchValue"
      :selected-items="selectedItems"
      @control-mousedown="onControlMouseDown"
      @remove-tag="removeTag"
      @clear="handleClear"
      @search-input="onSearchInput"
      @search-delete="onSearchDelete"
      @focus="onFocus"
      @blur="onBlur"
    />

    <div v-show="visible" class="u-tree-select__menu-container">
      <div class="u-tree-select__menu" @mousedown.prevent>
        <div v-if="loading" class="u-tree-select__tip">
          <div class="u-tree-select__tip-text">加载中...</div>
        </div>
        <div v-else-if="!visibleNodesCount" class="u-tree-select__tip">
          <div class="u-tree-select__tip-text">{{ searchValue ? '无匹配结果' : '暂无数据' }}</div>
        </div>
        <div v-else class="u-tree-select__list">
          <tree-select-option
            v-for="(item, index) in innerTree"
            :key="rootKey(item, index)"
            :node="item"
            :index="index"
            :level="0"
            :multiple="multiple"
            :selected-keys="selectedKeys"
            :expanded-map="expandedMap"
            :has-branch-nodes="hasBranchNodes"
            @toggle-expand="toggleExpand"
            @select="onSelect"
            @check="onCheck"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Emitter from '../mixins/emitter'
import TreeSelectControl from './tree-select-control.vue'
import TreeSelectOption from './tree-select-option.vue'
import {
  cloneNodes,
  buildFlatMap,
  collectExpandAll,
  hasBranchNodes,
  countVisibleNodes,
  findNode,
  collectCheckedKeys,
  setNodeChecked,
  setAllChecked,
  bubbleIndeterminate,
  syncCheckedFromValue,
  applyFilter,
  nodeKey
} from './utils'
import './style/index.css'

export default {
  name: 'UTreeSelect',
  components: { TreeSelectControl, TreeSelectOption },
  mixins: [Emitter],
  props: {
    value: { type: [Array, String, Number], default: null },
    data: { type: Array, default: () => [] },
    treeData: { type: Array, default: null },
    placeholder: { type: String, default: '请选择' },
    disabled: { type: Boolean, default: false },
    clearable: { type: Boolean, default: false },
    filterable: { type: Boolean, default: false },
    multiple: { type: Boolean, default: false },
    treeDefaultExpandAll: { type: Boolean, default: false },
    loading: { type: Boolean, default: false }
  },
  data() {
    return {
      visible: false,
      focused: false,
      searchValue: '',
      expandedMap: {},
      innerTree: []
    }
  },
  computed: {
    sourceData() {
      if (Array.isArray(this.treeData) && this.treeData.length) return this.treeData
      return Array.isArray(this.data) ? this.data : []
    },
    selectedKeys() {
      if (this.multiple) return Array.isArray(this.value) ? this.value.slice() : []
      if (this.value === undefined || this.value === null || this.value === '') return []
      return [this.value]
    },
    flatMap() {
      return buildFlatMap(this.sourceData)
    },
    selectedItems() {
      return this.selectedKeys.map(key => {
        const hit = this.flatMap[String(key)]
        return hit || { value: key, label: String(key) }
      })
    },
    displayLabel() {
      return this.selectedItems.length ? this.selectedItems[0].label : ''
    },
    hasValue() {
      if (this.multiple) return Array.isArray(this.value) && this.value.length > 0
      return this.value !== undefined && this.value !== null && this.value !== ''
    },
    hasBranchNodes() {
      return hasBranchNodes(this.innerTree)
    },
    visibleNodesCount() {
      return countVisibleNodes(this.innerTree)
    }
  },
  watch: {
    sourceData: {
      handler(val) {
        this.rebuildTree(val)
      },
      immediate: true,
      deep: true
    },
    value() {
      if (this.multiple) syncCheckedFromValue(this.$set, this.innerTree, this.selectedKeys)
    },
    treeDefaultExpandAll() {
      this.applyDefaultExpand()
    },
    visible(val) {
      if (val) {
        this.$nextTick(() => this.focusSearch())
      } else {
        this.searchValue = ''
        this.runFilter('')
      }
    }
  },
  mounted() {
    document.addEventListener('mousedown', this.onDocMouseDown)
  },
  beforeDestroy() {
    document.removeEventListener('mousedown', this.onDocMouseDown)
  },
  methods: {
    rootKey(item, index) {
      return nodeKey(item && item.value, 0, index)
    },
    focusSearch() {
      if (this.filterable && this.$refs.control) this.$refs.control.focusSearch()
    },
    rebuildTree(list) {
      this.innerTree = cloneNodes(list || [])
      this.applyDefaultExpand()
      if (this.multiple) syncCheckedFromValue(this.$set, this.innerTree, this.selectedKeys)
      if (this.searchValue) this.runFilter(this.searchValue)
    },
    applyDefaultExpand() {
      this.expandedMap = this.treeDefaultExpandAll
        ? collectExpandAll(this.innerTree)
        : {}
    },
    toggleExpand(node) {
      const key = String(node.value)
      this.$set(this.expandedMap, key, !this.expandedMap[key])
    },
    onDocMouseDown(e) {
      if (!this.visible) return
      const root = this.$refs.root
      if (root && !root.contains(e.target)) {
        this.visible = false
        this.focused = false
      }
    },
    onControlMouseDown() {
      if (this.disabled) return
      this.focused = true
      this.visible = !this.visible
      if (this.visible) this.$nextTick(() => this.focusSearch())
    },
    onFocus() {
      this.focused = true
    },
    onBlur() {
      setTimeout(() => {
        if (!this.visible) this.focused = false
      }, 150)
    },
    onSelect(node) {
      if (node.disabled) return
      this.emitChange(node.value)
      this.visible = false
      this.searchValue = ''
      this.runFilter('')
    },
    onCheck({ node, checked }) {
      if (node.disabled) return
      setNodeChecked(this.$set, node, checked)
      bubbleIndeterminate(this.$set, this.innerTree)
      this.emitChange(collectCheckedKeys(this.innerTree, []))
    },
    removeTag(item) {
      if (this.disabled) return
      const target = findNode(this.innerTree, item.value)
      if (target) {
        setNodeChecked(this.$set, target, false)
        bubbleIndeterminate(this.$set, this.innerTree)
      }
      this.emitChange(collectCheckedKeys(this.innerTree, []))
    },
    handleClear() {
      if (this.disabled) return
      if (this.multiple) {
        setAllChecked(this.$set, this.innerTree, false)
        this.emitChange([])
      } else {
        this.emitChange(null)
      }
      this.visible = false
      this.searchValue = ''
      this.runFilter('')
    },
    emitChange(val) {
      this.$emit('input', val)
      this.$emit('change', val)
      this.dispatch('UFormItem', 'form-change', val)
    },
    onSearchInput(e) {
      this.searchValue = e.target.value
      this.visible = true
      this.runFilter(this.searchValue)
    },
    onSearchDelete() {
      if (this.multiple && !this.searchValue && this.selectedItems.length) {
        this.removeTag(this.selectedItems[this.selectedItems.length - 1])
      }
    },
    runFilter(keyword) {
      const { expandMap } = applyFilter(this.$set, this.innerTree, keyword, this.expandedMap)
      this.expandedMap = expandMap
    }
  }
}
</script>
