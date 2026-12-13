<template>
  <div class="u-tree-select__control" @mousedown.prevent="$emit('control-mousedown')">
    <div class="u-tree-select__value-container">
      <!-- 多选 -->
      <div v-if="multiple" class="u-tree-select__multi-value">
        <div
          v-for="item in selectedItems"
          :key="String(item.value)"
          class="u-tree-select__multi-value-item-container"
        >
          <div class="u-tree-select__multi-value-item">
            <span class="u-tree-select__multi-value-label">{{ item.label }}</span>
            <span
              class="u-tree-select__value-remove"
              @mousedown.prevent.stop="$emit('remove-tag', item)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 348.333 348.333">
                <path :d="xPath" />
              </svg>
            </span>
          </div>
        </div>
        <div v-if="filterable" class="u-tree-select__input-container">
          <input
            ref="searchInput"
            class="u-tree-select__input"
            type="text"
            :disabled="disabled"
            :value="searchValue"
            @input="$emit('search-input', $event)"
            @focus="$emit('focus')"
            @blur="$emit('blur')"
            @keydown.delete="$emit('search-delete')"
          />
        </div>
      </div>

      <!-- 单选 -->
      <template v-else>
        <div
          v-show="!hasValue || (filterable && focused && open)"
          class="u-tree-select__placeholder"
        >{{ hasValue ? displayLabel : placeholder }}</div>
        <div
          v-show="hasValue && !(filterable && focused && open)"
          class="u-tree-select__single-value"
        >{{ displayLabel }}</div>
        <div v-if="filterable" class="u-tree-select__input-container">
          <input
            ref="searchInput"
            class="u-tree-select__input"
            type="text"
            :disabled="disabled"
            :value="searchValue"
            @input="$emit('search-input', $event)"
            @focus="$emit('focus')"
            @blur="$emit('blur')"
          />
        </div>
      </template>

      <div
        v-if="multiple && !hasValue && !searchValue"
        class="u-tree-select__placeholder"
      >{{ placeholder }}</div>
    </div>

    <div
      v-if="clearable && hasValue && !disabled"
      class="u-tree-select__x-container"
      title="清空"
      @mousedown.prevent.stop="$emit('clear')"
    >
      <svg class="u-tree-select__x" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 348.333 348.333">
        <path :d="xPath" />
      </svg>
    </div>

    <div class="u-tree-select__control-arrow-container">
      <i
        v-if="loading"
        class="iconfont icon-loading u-tree-select__loading"
      />
      <svg
        v-else
        class="u-tree-select__control-arrow"
        :class="{ 'u-tree-select__control-arrow--rotated': open }"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 292.362 292.362"
      >
        <path :d="arrowPath" />
      </svg>
    </div>
  </div>
</template>

<script>
import { ARROW_PATH, X_PATH } from './icons'

export default {
  name: 'UTreeSelectControl',
  props: {
    multiple: Boolean,
    filterable: Boolean,
    disabled: Boolean,
    clearable: Boolean,
    loading: Boolean,
    open: Boolean,
    focused: Boolean,
    hasValue: Boolean,
    placeholder: String,
    displayLabel: String,
    searchValue: String,
    selectedItems: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      arrowPath: ARROW_PATH,
      xPath: X_PATH
    }
  },
  methods: {
    focusSearch() {
      const input = this.$refs.searchInput
      if (input) input.focus()
    }
  }
}
</script>
