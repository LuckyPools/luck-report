import { trigger } from './config'
import { parseSwitchValue } from './index'

let confGlobal
let someSpanIsNot24

export function dialogWrapper(str) {
  return `<u-dialog v-bind="$attrs" v-on="$listeners" @open="onOpen" @close="onClose" :title="$t('searchForm.dialogTitle')">
    ${str}
    <div slot="footer">
      <u-button @click="close">{{ $t('searchForm.cancel') }}</u-button>
      <u-button type="primary" @click="handleConfirm">{{ $t('searchForm.confirm') }}</u-button>
    </div>
  </u-dialog>`
}

export function vueTemplate(str) {
  return `<template>
    <div>
      ${str}
    </div>
  </template>`
}

export function vueScript(str) {
  return `<script>
    ${str}
  </script>`
}

export function cssStyle(cssStr) {
  return `<style>
    ${cssStr}
  </style>`
}

function buildFormTemplate(conf, child, type) {
  let labelPosition = ''
  if (conf.labelPosition !== 'right') {
    labelPosition = `labelPosition="${conf.labelPosition}"`
  }
  const disabled = conf.disabled ? `:disabled="${conf.disabled}"` : ''
  let str = `<u-form ref="${conf.formRef}" :model="${conf.formModel}" :rules="${conf.formRules}" size="${conf.size}" ${disabled} :label-width="${conf.labelWidth}" ${labelPosition} @submit.native.prevent>
      ${child}
      ${buildFromBtns(conf, type)}
    </u-form>`
  if (someSpanIsNot24) {
    str = `<u-row :gutter="${conf.gutter}">
        ${str}
      </u-row>`
  }
  return str
}

function buildFromBtns(conf, type) {
  let str = ''
  if (conf.formBtns && type === 'file') {
    str = `
        <u-row>
          <u-form-item>
            <u-button type="info"  @click.prevent="resetForm" style="display: inline-flex; align-items: center; justify-content: center;">
                <i class="iconfont icon-refresh"></i>
                <span style="margin-left: 4px">{{ $t('searchForm.reset') }}</span>  
            </u-button>
            <u-button type="primary" @click.prevent="submitForm" style="margin-left: 5px; display: inline-flex; align-items: center; justify-content: center;">
                <i class="iconfont icon-search"></i>
                <span style="margin-left: 4px">{{ $t('searchForm.search') }}</span>
            </u-button>
          </u-form-item>
        </u-row>
    `
    if (someSpanIsNot24) {
      str = `<u-col :span="24">
          ${str}
        </u-col>`
    }
  }
  return str
}

// span不为24的用u-col包裹
function colWrapper(element, str) {
  if (someSpanIsNot24 || element.span !== 24) {
    return `<u-col :span="${element.span}">
      ${str}
    </u-col>`
  }
  return str
}

const layouts = {
  colFormItem(element) {
    let labelWidth = ''
    if (element.labelWidth && element.labelWidth !== confGlobal.labelWidth) {
      labelWidth = `:label-width="${element.labelWidth}"`
    }
    const required = !trigger[element.tag] && element.required ? 'required' : ''
    const tagDom = tags[element.tag] ? tags[element.tag](element) : null
    let str = `<u-form-item ${labelWidth} label="${element.label}" prop="${element.vModel}" ${required}>
        ${tagDom}
      </u-form-item>`
    str = colWrapper(element, str)
    return str
  },
  rowFormItem(element) {
    const type = element.type === 'default' ? '' : `type="${element.type}"`
    const justify = element.type === 'default' ? '' : `justify="${element.justify}"`
    const align = element.type === 'default' ? '' : `align="${element.align}"`
    const gutter = element.gutter ? `:gutter="${element.gutter}"` : ''
    const children = element.children && Array.isArray(element.children) ? element.children.map(el => layouts[el.layout](el)) : []
    let str = `<u-row ${type} ${justify} ${align} ${gutter}>
      ${children.join('\n')}
    </u-row>`
    str = colWrapper(element, str)
    return str
  }
}

const tags = {
  'u-button': el => {
    const type = el.type ? `type="${el.type}"` : ''
    let child = buildElButtonChild(el)

    if (child) child = `\n${child}\n` // 换行
    return `<${el.tag} ${type}>${child}</${el.tag}>`
  },
  'u-input': el => {
    const {
      vModel, clearable, placeholder, width
    } = attrBuilder(el)
    const type = el.type ? `type="${el.type}"` : ''
    return `<${el.tag} ${vModel} ${type} ${placeholder} ${clearable} ${width}></${el.tag}>`
  },
  'u-input-number': el => {
    const { vModel } = attrBuilder(el)
    const minNum = toFiniteNumber(el.min)
    const maxNum = toFiniteNumber(el.max)
    const min = minNum !== null ? `:min="${minNum}"` : ''
    const max = maxNum !== null ? `:max="${maxNum}"` : ''

    return `<${el.tag} ${vModel} ${min} ${max}></${el.tag}>`
  },
  'u-select': el => {
    const {
      vModel, clearable, placeholder, width
    } = attrBuilder(el)
    const multiple = el.multiple ? 'multiple' : ''
    const loading = el.optionSource === 'dataset' ? `:loading="!!dsLoading['${el.vModel}']"` : ''
    let child = buildElSelectChild(el)

    if (child) child = `\n${child}\n` // 换行
    return `<${el.tag} ${vModel} ${placeholder} ${multiple} ${clearable} ${width} ${loading}>${child}</${el.tag}>`
  },
  'u-tree-select': el => {
    const {
      vModel, clearable, placeholder, width
    } = attrBuilder(el)
    const multiple = el.multiple ? 'multiple' : ''
    const treeDefaultExpandAll = el.treeDefaultExpandAll ? 'tree-default-expand-all' : ''
    const hasOptions = (el.options && el.options.length) || el.optionSource === 'dataset'
    const treeData = hasOptions ? `:tree-data="${el.vModel}Options"` : ''
    const loading = el.optionSource === 'dataset' ? `:loading="!!dsLoading['${el.vModel}']"` : ''
    return `<${el.tag} ${vModel} ${treeData} ${placeholder} ${multiple} ${clearable} ${treeDefaultExpandAll} ${width} ${loading}></${el.tag}>`
  },
  'u-radio-group': el => {
    const { vModel } = attrBuilder(el)
    let child = buildElRadioGroupChild(el)

    if (child) child = `\n${child}\n` // 换行
    return `<${el.tag} ${vModel}>${child}</${el.tag}>`
  },
  'u-checkbox-group': el => {
    const { vModel } = attrBuilder(el)
    let child = buildElCheckboxGroupChild(el)

    if (child) child = `\n${child}\n` // 换行
    return `<${el.tag} ${vModel}>${child}</${el.tag}>`
  },
  'u-switch': el => {
    const { vModel } = attrBuilder(el)
    const active = el.activeValue == null || el.activeValue === ''
      ? true
      : parseSwitchValue(el.activeValue)
    const inactive = el.inactiveValue == null || el.inactiveValue === ''
      ? false
      : parseSwitchValue(el.inactiveValue)
    const activeValue = active !== true ? `:activeValue='${JSON.stringify(active)}'` : ''
    const inactiveValue = inactive !== false ? `:inactiveValue='${JSON.stringify(inactive)}'` : ''

    return `<${el.tag} ${vModel} ${activeValue} ${inactiveValue}></${el.tag}>`
  },
  'u-cascader': el => {
    const {
      vModel, clearable, placeholder, width
    } = attrBuilder(el)
    const options = el.options ? `:options="${el.vModel}Options"` : ''
    const props = el.props ? `:props="${el.vModel}Props"` : ''
    const showAllLevels = el['show-all-levels'] ? '' : ':show-all-levels="false"'
    const separator = el.separator === '/' ? '' : `separator="${el.separator}"`

    return `<${el.tag} ${vModel} ${options} ${props} ${width} ${showAllLevels} ${placeholder} ${separator} ${clearable}></${el.tag}>`
  },

  'u-date-picker': el => {
    const {
      vModel, clearable, placeholder, width
    } = attrBuilder(el)
    const format = el.format ? `format="${el.format}"` : ''
    const valueFormat = el['valueFormat'] ? `valueFormat="${el['valueFormat']}"` : ''
    const type = el.type === 'date' ? '' : `type="${el.type}"`

    return `<${el.tag} ${type} ${vModel} ${format} ${valueFormat} ${width} ${placeholder} ${clearable}></${el.tag}>`
  },


}

function attrBuilder(el) {
  return {
    vModel: `v-model="${confGlobal.formModel}.${el.vModel}"`,
    clearable: el.clearable ? 'clearable' : '',
    placeholder: el.placeholder ? `placeholder="${el.placeholder}"` : '',
    width: el.style && el.style.width ? ':style="{width: \'100%\'}"' : ''
  }
}

function toFiniteNumber(val) {
  if (val === null || val === undefined || val === '') return null
  const num = typeof val === 'number' ? val : Number(val)
  return Number.isFinite(num) ? num : null
}

function buildElButtonChild(conf) {
  const text = conf.defaultValue != null && conf.defaultValue !== ''
    ? conf.defaultValue
    : conf.default
  return text ? String(text) : ''
}

function buildElSelectChild(conf) {
  const children = []
  if ((conf.options && conf.options.length) || conf.optionSource === 'dataset') {
    children.push(`<u-option v-for="(item, index) in ${conf.vModel}Options" :key="index" :label="item.label" :value="item.value" :disabled="item.disabled"></u-option>`)
  }
  return children.join('\n')
}

function buildElRadioGroupChild(conf) {
  const children = []
  if ((conf.options && conf.options.length) || conf.optionSource === 'dataset') {
    const border = conf.border ? 'border' : ''
    children.push(`<u-radio v-for="(item, index) in ${conf.vModel}Options" :key="index" :label="item.value" :disabled="item.disabled" ${border}>{{item.label}}</u-radio>`)
  }
  return children.join('\n')
}

function buildElCheckboxGroupChild(conf) {
  const children = []
  if ((conf.options && conf.options.length) || conf.optionSource === 'dataset') {
    const border = conf.border ? 'border' : ''
    children.push(`<u-checkbox v-for="(item, index) in ${conf.vModel}Options" :key="index" :label="item.value" :disabled="item.disabled" ${border}>{{item.label}}</u-checkbox>`)
  }
  return children.join('\n')
}



export function makeUpHtml(conf, type) {
  const htmlList = []
  confGlobal = conf
  someSpanIsNot24 = conf.fields && Array.isArray(conf.fields) ? conf.fields.some(item => item.span !== 24) : false
  if (conf.fields && Array.isArray(conf.fields)) {
    conf.fields.forEach(el => {
      htmlList.push(layouts[el.layout](el))
    })
  }
  const htmlStr = htmlList.join('\n')

  let temp = buildFormTemplate(conf, htmlStr, type)
  if (type === 'dialog') {
    temp = dialogWrapper(temp)
  }
  confGlobal = null
  return temp
}
