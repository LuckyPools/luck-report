<template>
  <div class="container">
    <div class="left-board">
      <div class="logo-wrapper">
        <div class="logo">
          <img :src="logo" alt="logo"> Form Generator
        </div>
      </div>
      <div class="left-scrollbar">
        <div class="components-list">
          <div class="components-title">
            {{ $t('searchForm.inputComponents') }}
          </div>
          <draggable
            class="components-draggable"
            :list="inputComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            @end="onEnd"
          >
            <div
              v-for="(element, index) in inputComponents" :key="index" class="components-item"
              @click="addComponent(element)"
            >
              <div class="components-body">
                {{ element.label }}
              </div>
            </div>
          </draggable>
          <div class="components-title">
            {{ $t('searchForm.selectComponents') }}
          </div>
          <draggable
            class="components-draggable"
            :list="selectComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            @end="onEnd"
          >
            <div
              v-for="(element, index) in selectComponents"
              :key="index"
              class="components-item"
              @click="addComponent(element)"
            >
              <div class="components-body">
                {{ element.label }}
              </div>
            </div>
          </draggable>
          <div class="components-title">
            {{ $t('searchForm.layoutComponents') }}
          </div>
          <draggable
            class="components-draggable" :list="layoutComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }" :clone="cloneComponent"
            draggable=".components-item" :sort="false" @end="onEnd"
          >
            <div
              v-for="(element, index) in layoutComponents" :key="index" class="components-item"
              @click="addComponent(element)"
            >
              <div class="components-body">
                {{ element.label }}
              </div>
            </div>
          </draggable>
        </div>
      </div>
    </div>

    <div class="center-board">
      <div class="action-bar">
        <u-button icon="icon-cloud-download" type="text" @click="download">
          {{ $t('searchForm.exportVueFile') }}
        </u-button>
        <u-button class="copy-btn-main" icon="icon-copy" type="text" @click="copy">
          {{ $t('searchForm.copyCode') }}
        </u-button>
        <u-button class="delete-btn" icon="icon-delete" type="text" @click="empty">
          {{ $t('searchForm.clear') }}
        </u-button>
      </div>
      <div class="center-scrollbar">
        <u-row class="center-board-row" :gutter="formConf.gutter">
          <u-form
            :size="formConf.size"
            :labelPosition="formConf.labelPosition"
            :disabled="formConf.disabled"
            :label-width="formConf.labelWidth"
          >
            <draggable class="drawing-board" :list="drawingList" :animation="340" group="componentsGroup">
              <draggable-item
                v-for="(element, index) in drawingList"
                :key="element.renderKey"
                :drawing-list="drawingList"
                :element="element"
                :index="index"
                :active-id="activeId"
                :form-conf="formConf"
                @activeItem="activeFormItem"
                @copyItem="drawingItemCopy"
                @deleteItem="drawingItemDelete"
              />
            </draggable>
            <div v-show="!drawingList.length" class="empty-info">
              {{ $t('searchForm.dragComponents') }}
            </div>
          </u-form>
        </u-row>
      </div>
    </div>

    <right-panel
      :active-data="activeData"
      :form-conf="formConf"
      :show-field="!!drawingList.length"
      :drawing-list="drawingList"
      @tag-change="tagChange"
    />

    <code-type-dialog
      :visible.sync="dialogVisible"
      :title="$t('searchForm.generateType')"
      :show-file-name="showFileName"
      @confirm="generate"
    />
    <input id="copyNode" type="hidden">
  </div>
</template>

<script>
import draggable from 'vuedraggable'
import beautifier from 'js-beautify'
import ClipboardJS from 'clipboard'

import RightPanel from './right-panel/index.vue'
import CodeTypeDialog from './code-type-dialog/index.vue'
import DraggableItem from './draggable-item/index.vue'
import UButton from '@/components/button/index.vue'
import URow from '@/components/row/index.vue'
import UCol from '@/components/col/index.vue'

import render from './utils/render'
import { inputComponents, selectComponents, layoutComponents, formConf } from './utils/config'
import { beautifierConf, titleCase, parseSwitchValue } from './utils'
import { makeUpHtml, vueTemplate, vueScript, cssStyle } from './utils/html'
import { makeUpJs } from './utils/js'
import { makeUpCss } from './utils/css'
import { drawingDefaultValue, initDrawingDefaultValue, cleanDrawingDefaultValue } from './utils/drawingDefault'
import logo from '@/assets/images/form-designer/logo.png'
import UForm from "@/components/form/index.vue";
import { showAlert, showConfirm } from '@/utils/comnon.js';
import {deepCopy} from "@/components/utils";


let oldActiveId
let tempActiveData
let clipboard = null

/* eslint-disable */
export default {
  components: {
    UForm,
    draggable,
    render,
    RightPanel,
    CodeTypeDialog,
    DraggableItem,
    UButton,
    URow,
    UCol
  },
  props:{
    searchFormConfig: {
        type: Object,
        default: () => {}
     }
  },
  data() {
    return {
      logo,
      idGlobal: 100,
      // 字段名计数器：与 formId 解耦
      fieldIdGlobal: 100,
      formConf,
      inputComponents,
      selectComponents,
      layoutComponents,

      labelWidth: 100,
      drawingList: drawingDefaultValue,
      drawingData: {},
      activeId: drawingDefaultValue[0].formId,
      drawerVisible: false,
      formData: {},
      dialogVisible: false,
      generateConf: null,
      showFileName: false,
      activeData: drawingDefaultValue[0]
    }
  },
  beforeCreate() {
    initDrawingDefaultValue()
  },
  created() {
    // 防止 firefox 下 拖拽 会新打卡一个选项卡
    document.body.ondrop = event => {
      event.preventDefault()
      event.stopPropagation()
    }
  },
  watch: {
    activeId: {
      handler(val) {
        oldActiveId = val
      },
      immediate: true
    },
    searchFormConfig:{
      handler(val) {
        if(val){
          const { fields, ...rest } = val;
          this.formConf = deepCopy(rest);
          this.drawingList = deepCopy(fields)
          this.stripObsoleteFieldProps(this.drawingList)
          this.hydrateInputNumberMinMax(this.drawingList)
          this.hydrateSwitchValues(this.drawingList)
          this.syncComponentCounters()
        }
      },
      immediate: true
    }
  },
  mounted() {
    clipboard = new ClipboardJS('#copyNode', {
      text: trigger => {
        const codeStr = this.generateCode()
        showAlert(this.$t('searchForm.codeCopied'))
        return codeStr
      }
    })
    clipboard.on('error', e => {
      showAlert(this.$t('searchForm.codeCopyFailed'))
    })
  },
  beforeDestroy() {
    clipboard.destroy()
  },
  methods: {
    activeFormItem(element) {
      this.activeData = element
      this.activeId = element.formId
    },
    onEnd(obj, a) {
      if (obj.from !== obj.to) {
        this.activeData = tempActiveData
        this.activeId = this.idGlobal
      }
    },
    syncComponentCounters() {
      let maxFormId = 0
      let maxFieldId = 0
      const walk = (list) => {
        for (const item of (list || [])) {
          if (item.formId !== undefined) {
            maxFormId = Math.max(maxFormId, Number(item.formId) || 0)
          }
          const match = /^field(\d+)$/.exec(String(item.vModel || ''))
          if (match) {
            maxFieldId = Math.max(maxFieldId, parseInt(match[1], 10))
          }
          if (Array.isArray(item.children)) {
            walk(item.children)
          }
        }
      }
      walk(this.drawingList)
      this.idGlobal = Math.max(this.idGlobal, maxFormId)
      this.fieldIdGlobal = Math.max(this.fieldIdGlobal, maxFieldId)
    },
    stripObsoleteFieldProps(list) {
      const obsoleteKeys = [
        'prepend', 'append', 'prefixIcon', 'suffixIcon',
        'maxlength', 'showWordLimit', 'controlsPosition',
        'stepStrictly', 'precision', 'filterable',
        'activeColor', 'inactiveColor', 'activeText', 'inactiveText',
        'optionType', 'icon', 'showTip', 'size'
      ]
      const walk = (items) => {
        for (const el of (items || [])) {
          obsoleteKeys.forEach((key) => {
            if (Object.prototype.hasOwnProperty.call(el, key)) {
              this.$delete(el, key)
            }
          })
          if (Array.isArray(el.children)) {
            walk(el.children)
          }
        }
      }
      walk(list)
    },
    hydrateInputNumberMinMax(list) {
      const walk = (items) => {
        for (const el of (items || [])) {
          if (el.tag === 'u-input-number') {
            if (el.min === undefined) el.min = null
            if (el.max === undefined) el.max = null
          }
          if (Array.isArray(el.children)) {
            walk(el.children)
          }
        }
      }
      walk(list)
    },
    hydrateSwitchValues(list) {
      const walk = (items) => {
        for (const el of (items || [])) {
          if (el.tag === 'u-switch') {
            if (el.activeValue !== undefined) el.activeValue = parseSwitchValue(el.activeValue)
            if (el.inactiveValue !== undefined) el.inactiveValue = parseSwitchValue(el.inactiveValue)
            if (el.defaultValue !== undefined && el.defaultValue !== null) {
              el.defaultValue = parseSwitchValue(el.defaultValue)
            }
          }
          if (Array.isArray(el.children)) {
            walk(el.children)
          }
        }
      }
      walk(list)
    },
    isFiniteNumber(v) {
      return typeof v === 'number' && Number.isFinite(v)
    },
    validateFormFields() {
      const walk = (list) => {
        for (const el of (list || [])) {
          if (
            el.tag === 'u-input-number'
            && this.isFiniteNumber(el.min)
            && this.isFiniteNumber(el.max)
            && el.min > el.max
          ) {
            return this.$t('searchForm.minMaxInvalid')
          }
          if (Array.isArray(el.children)) {
            const err = walk(el.children)
            if (err) return err
          }
        }
        return null
      }
      return walk(this.drawingList)
    },
    addComponent(item) {
      const clone = this.cloneComponent(item)
      this.drawingList.push(clone)
      this.activeFormItem(clone)
    },
    cloneComponent(origin) {
      const clone = JSON.parse(JSON.stringify(origin))
      clone.formId = ++this.idGlobal
      clone.span = formConf.span
      clone.renderKey = +new Date() // 改变renderKey后可以实现强制更新组件
      if (!clone.layout) clone.layout = 'colFormItem'
      if (clone.layout === 'colFormItem') {
        clone.vModel = `field${++this.fieldIdGlobal}`
        clone.placeholder !== undefined && (clone.placeholder += clone.label)
        tempActiveData = clone
      } else if (clone.layout === 'rowFormItem') {
        delete clone.label
        clone.componentName = `row${this.idGlobal}`
        clone.gutter = this.formConf.gutter
        tempActiveData = clone
      }
      return tempActiveData
    },
    AssembleFormData() {
      const err = this.validateFormFields()
      if (err) {
        showAlert(err)
        return false
      }
      this.formData = {
        fields: JSON.parse(JSON.stringify(this.drawingList)),
        ...this.formConf
      }
      return true
    },
    generate(data) {
      const func = this[`exec${titleCase(this.operationType)}`]
      this.generateConf = data
      func && func(data)
    },
    execRun(data) {
      this.AssembleFormData()
      this.drawerVisible = true
    },
    execDownload(data) {
      const codeStr = this.generateCode()
      const blob = new Blob([codeStr], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = data.fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    },
    execCopy(data) {
      document.getElementById('copyNode').click()
    },
    empty() {
      showConfirm(this.$t('searchForm.confirmClear'), { type: 'warning' }).then(
        () => {
          this.drawingList = []
          cleanDrawingDefaultValue()
        }
      )
    },
    drawingItemCopy(item, parent) {
      let clone = JSON.parse(JSON.stringify(item))
      clone = this.createIdAndKey(clone)
      parent.push(clone)
      this.activeFormItem(clone)
    },
    createIdAndKey(item) {
      item.formId = ++this.idGlobal
      item.renderKey = +new Date()
      if (item.layout === 'colFormItem') {
        item.vModel = `field${++this.fieldIdGlobal}`
      } else if (item.layout === 'rowFormItem') {
        item.componentName = `row${this.idGlobal}`
      }
      if (Array.isArray(item.children)) {
        item.children = item.children.map(childItem => this.createIdAndKey(childItem))
      }
      return item
    },
    drawingItemDelete(index, parent) {
      parent.splice(index, 1)
      this.$nextTick(() => {
        const len = this.drawingList.length
        if (len) {
          this.activeFormItem(this.drawingList[len - 1])
        }
      })
    },
    generateCode() {
      const { type } = this.generateConf
      this.AssembleFormData()
      const script = vueScript(makeUpJs(this.formData, type))
      const html = vueTemplate(makeUpHtml(this.formData, type))
      const css = cssStyle(makeUpCss(this.formData))
      return beautifier.html(html + script + css, beautifierConf.html)
    },
    download() {
      this.dialogVisible = true
      this.showFileName = true
      this.operationType = 'download'
    },
    run() {
      this.dialogVisible = true
      this.showFileName = false
      this.operationType = 'run'
    },
    copy() {
      this.dialogVisible = true
      this.showFileName = false
      this.operationType = 'copy'
    },
    tagChange(newTag) {
      newTag = this.cloneComponent(newTag)
      newTag.vModel = this.activeData.vModel
      newTag.formId = this.activeId
      newTag.span = this.activeData.span
      delete this.activeData.tag
      delete this.activeData.tagIcon
      delete this.activeData.document
      Object.keys(newTag).forEach(key => {
        if (this.activeData[key] !== undefined
          && typeof this.activeData[key] === typeof newTag[key]) {
          newTag[key] = this.activeData[key]
        }
      })
      this.activeData = newTag
      this.updateDrawingList(newTag, this.drawingList)
    },
    updateDrawingList(newTag, list) {
      const index = list.findIndex(item => item.formId === this.activeId)
      if (index > -1) {
        list.splice(index, 1, newTag)
      } else {
        list.forEach(item => {
          if (Array.isArray(item.children)) this.updateDrawingList(newTag, item.children)
        })
      }
    },
    generateTemplate() {
      this.generateConf = {
        fileName: "",
        type: "file"
      }
      return this.generateCode()
    }
  }
}
</script>

<style >
:root {
  --dialog-height: 560px;
}
.editor-tabs{
  background: #121315;
}

.left-scrollbar .u-scrollbar__wrap {
  box-sizing: border-box;
  overflow-x: hidden !important;
  margin-bottom: 0 !important;
}
.center-tabs{
  ul{
    width: 100%;

    li{
      width: 50%;
      border: none !important;
      padding: 0.785em 0 !important;
      text-align: center;
    }
  }
}

.center-tabs.u-tabs.tabs .nav.top li.active{
  border-bottom: 1px solid rgba(34,36,38,.15) !important;
}

.reg-item{
  padding: 12px 6px;
  background: #f8f8f8;
  position: relative;
  border-radius: 4px;
  .close-btn{
    position: absolute;
    right: -6px;
    top: -6px;
    display: block;
    width: 16px;
    height: 16px;
    line-height: 16px;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 50%;
    color: #fff;
    text-align: center;
    z-index: 1;
    cursor: pointer;
    font-size: 12px;
    &:hover{
      background: rgba(210, 23, 23, 0.5)
    }
  }
  & + .reg-item{
    margin-top: 18px;
  }
}
.action-bar{
  & .u-button+.u-button {
    margin-left: 15px;
  }
  & i {
    font-size: 20px;
    vertical-align: middle;
    position: relative;
    top: -1px;
  }
}

.custom-tree-node{
  width: 100%;
  font-size: 14px;
  .node-operation{
    float: right;
  }
  i[class*="el-icon"] + i[class*="el-icon"]{
    margin-left: 6px;
  }
  .u-icon-plus{
    color: #409EFF;
  }
  .u-icon-delete{
    color: #157a0c;
  }
}

.left-scrollbar .u-scrollbar__view{
  overflow-x: hidden;
}

.container {
  position: relative;
  width: 100%;
  height: 100%;
}

.components-list {
  padding: 8px;
  box-sizing: border-box;
  height: 100%;
  .components-item {
    display: inline-block;
    width: 48%;
    margin: 1%;
    transition: transform 0ms !important;
  }
}
.components-draggable{
  padding-bottom: 20px;
}
.components-title{
  font-size: 14px;
  color: #222;
  margin: 6px 2px;
}

.components-body {
  padding: 8px 10px;
  background: #f6f7ff;
  font-size: 12px;
  cursor: move;
  border: 1px dashed #f6f7ff;
  border-radius: 3px;
  &:hover {
    border: 1px dashed #787be8;
    color: #787be8;
  }
}

.left-board {
  width: 260px;
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
}
.left-scrollbar{
  height: var(--dialog-height);
  overflow: hidden;
}
.center-scrollbar {
  border-left: 1px solid #f1e8e8;
  border-right: 1px solid #f1e8e8;
  box-sizing: border-box;
}
.center-board {
  width: auto;
  margin: 0 350px 0 260px;
  box-sizing: border-box;
}
.empty-info{
  position: absolute;
  top: 46%;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 18px;
  color: #ccb1ea;
  letter-spacing: 4px;
}
.action-bar{
  position: relative;
  height: 42px;
  text-align: right;
  padding: 0 15px;
  box-sizing: border-box;;
  border: 1px solid #f1e8e8;
  border-top: none;
  border-left: none;
  .delete-btn{
    color: #F56C6C;
  }
}
.logo-wrapper{
  position: relative;
  height: 42px;
  background: #fff;
  border-bottom: 1px solid #f1e8e8;
  box-sizing: border-box;
}
.logo{
  position: absolute;
  left: 12px;
  top: 6px;
  line-height: 30px;
  color: #00afff;
  font-weight: 600;
  font-size: 17px;
  white-space: nowrap;
  > img{
    width: 30px;
    height: 30px;
    vertical-align: top;
  }
  .github{
    display: inline-block;
    vertical-align: sub;
    margin-left: 15px;
    > img{
      height: 22px;
    }
  }
}

.center-board-row {
  padding: 12px 12px 15px 12px;
  box-sizing: border-box;
  overflow-x: hidden;
  & > .u-form {
    height: 100%;
    width: 100%;
  }
}
.drawing-board {
  height: var(--dialog-height);
  overflow-y: scroll;
  overflow-x: hidden;
  position: relative;
  overflow-x: hidden;
  .components-body {
    padding: 0;
    margin: 0;
    font-size: 0;
  }
  .sortable-ghost {
    position: relative;
    display: block;
    overflow: hidden;
    &::before {
      content: " ";
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 3px;
      background: rgb(89, 89, 223);
      z-index: 2;
    }
  }
  .components-item.sortable-ghost {
    width: 100%;
    height: 60px;
    background-color: #f6f7ff;
  }
  .active-from-item {
    & > .u-form-item{
      background: #f6f7ff;
      border-radius: 6px;
    }
    & > .drawing-item-copy, & > .drawing-item-delete{
      display: initial;
    }
    & > .component-name{
      color: #409EFF;
    }
  }
  .u-form-item{
    margin-bottom: 15px;
  }
}
.drawing-item{
  position: relative;
  cursor: move;
  &.unfocus-bordered:not(.activeFromItem) > div:first-child  {
    border: 1px dashed #ccc;
  }
  .u-form-item{
    padding: 12px 10px;
  }
}
.drawing-row-item{
  position: relative;
  cursor: move;
  box-sizing: border-box;
  border: 1px dashed #ccc;
  border-radius: 3px;
  padding: 0 2px;
  margin-bottom: 15px;
  .drawing-row-item {
    margin-bottom: 2px;
  }
  .u-col{
    margin-top: 22px;
  }
  .u-form-item{
    margin-bottom: 0;
  }
  .drag-wrapper{
    min-height: 80px;
  }
  &.active-from-item{
    border: 1px dashed #409EFF;
  }
  .component-name{
    position: absolute;
    top: 0;
    left: 0;
    font-size: 12px;
    color: #bbb;
    display: inline-block;
    padding: 0 6px;
  }
}
.drawing-item, .drawing-row-item{
  &:hover {
    & > .u-form-item{
      background: #f6f7ff;
      border-radius: 6px;
    }
    & > .drawing-item-copy, & > .drawing-item-delete{
      display: initial;
    }
  }
  & > .drawing-item-copy, & > .drawing-item-delete{
    display: none;
    position: absolute;
    top: -10px;
    width: 22px;
    height: 22px;
    line-height: 22px;
    text-align: center;
    border-radius: 50%;
    font-size: 12px;
    border: 1px solid;
    cursor: pointer;
    z-index: 1;
  }
  & > .drawing-item-copy{
    right: 56px;
    border-color: #409EFF;
    color: #409EFF;
    background: #fff;
    &:hover{
      background: #409EFF;
      color: #fff;
    }
  }
  & > .drawing-item-delete{
    right: 24px;
    border-color: #F56C6C;
    color: #F56C6C;
    background: #fff;
    &:hover{
      background: #F56C6C;
      color: #fff;
    }
  }
}

.u-radio-small-button {
  padding: 0 12px 0 9px !important;
}
</style>
