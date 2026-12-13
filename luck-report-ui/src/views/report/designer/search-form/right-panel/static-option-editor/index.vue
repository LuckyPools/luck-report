<template>
  <draggable
    :list="localList"
    :animation="340"
    :group="depth === 0 ? 'selectItem' : undefined"
    handle=".option-drag"
    @change="emitList"
  >
    <div v-for="(item, index) in localList" :key="index">
      <div
        class="select-item"
        :style="depth > 0 ? { marginLeft: `${depth * 16}px` } : undefined"
      >
        <div class="select-line-icon option-drag">
          <i class="iconfont icon-success" />
        </div>
        <u-input
          class="option-input"
          :value="item.label"
          :placeholder="$t('searchForm.optionName')"
          size="small"
          @input="updateItem(index, { label: $event })"
        />
        <u-input
          class="option-input"
          :placeholder="$t('searchForm.optionValue')"
          size="small"
          :value="formatValue(item.value)"
          @input="setOptionValue(index, $event)"
        />
        <div
          v-if="hierarchical"
          class="select-line-icon add-child-btn"
          :title="$t('searchForm.addChildOption')"
          @click="addChild(index)"
        >
          +
        </div>
        <div class="close-btn select-line-icon" @click="removeItem(index)">
          <i class="iconfont icon-delete" />
        </div>
      </div>
      <static-option-editor
        v-if="hierarchical && item.children && item.children.length"
        :value="item.children"
        :depth="depth + 1"
        :hierarchical="hierarchical"
        @input="(children) => updateItem(index, { children })"
      />
    </div>
  </draggable>
</template>

<script>
import draggable from 'vuedraggable'
import UInput from '@/components/input/index.vue'
import { isNumberStr, toSafeNumber } from '../../utils'

export default {
  name: 'StaticOptionEditor',
  components: { draggable, UInput },
  props: {
    value: {
      type: Array,
      default: () => []
    },
    depth: {
      type: Number,
      default: 0
    },
    hierarchical: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    localList: {
      get() {
        return this.value || []
      },
      set(val) {
        this.$emit('input', val)
      }
    }
  },
  methods: {
    emitList() {
      this.$emit('input', this.localList.slice())
    },
    updateItem(index, patch) {
      const next = this.localList.map((item, i) => (i === index ? { ...item, ...patch } : item))
      this.$emit('input', next)
    },
    formatValue(val) {
      if (val === null || val === undefined) return ''
      return String(val)
    },
    setOptionValue(index, val) {
      const value = isNumberStr(val) ? toSafeNumber(val) : val
      this.updateItem(index, { value })
    },
    addChild(index) {
      const item = this.localList[index]
      const children = [...(item.children || []), { label: '', value: '' }]
      this.updateItem(index, { children })
    },
    removeItem(index) {
      const next = this.localList.filter((_, i) => i !== index)
      this.$emit('input', next)
    }
  }
}
</script>

<style scoped>
.select-item {
  display: flex;
  border: 1px dashed #fff;
  box-sizing: border-box;
  align-items: center;
  width: 100%;
}
.select-item >>> .option-input.u-input {
  flex: 1 1 0;
  min-width: 0;
  width: auto;
  margin-left: 4px;
}
.select-item .close-btn {
  cursor: pointer;
  color: #f56c6c;
  flex: 0 0 auto;
}
.select-item + .select-item {
  margin-top: 4px;
}
.select-item.sortable-chosen {
  border: 1px dashed #409eff;
}
.select-line-icon {
  line-height: 32px;
  font-size: 22px;
  padding: 0 4px;
  color: #777;
  flex: 0 0 auto;
}
.option-drag {
  cursor: move;
}
.add-child-btn {
  cursor: pointer;
  color: #409eff;
  font-weight: bold;
  font-size: 18px;
  user-select: none;
}
</style>
