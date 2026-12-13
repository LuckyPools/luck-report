import {$t} from "@/locales";
export const formConf = {
  formRef: 'uForm',
  tag: 'u-form',
  formModel: 'formData',
  size: 'medium',
  labelPosition: 'right',
  labelWidth: 100,
  formRules: 'rules',
  gutter: 15,
  disabled: false,
  span: 24,
  formBtns: true
}

export const inputComponents = [
  {
    label: $t('searchForm.singleLineText'),
    tag: 'u-input',
    tagIcon: 'input',
    placeholder: $t('searchForm.pleaseEnter'),
    defaultValue: undefined,
    span: 24,
    labelWidth: null,
    style: { width: '100%' },
    clearable: true,
    required: true,
    regList: [],
    changeTag: true,
    document: '/component/input'
  },
  {
    label: $t('searchForm.counter'),
    tag: 'u-input-number',
    tagIcon: 'number',
    defaultValue: undefined,
    span: 24,
    labelWidth: null,
    min: null,
    max: null,
    required: true,
    regList: [],
    changeTag: true,
    document: '/component/input-number'
  }
]

export const selectComponents = [
  {
    label: $t('searchForm.dropdownSelect'),
    tag: 'u-select',
    tagIcon: 'select',
    placeholder: $t('searchForm.pleaseSelect'),
    defaultValue: undefined,
    span: 24,
    labelWidth: null,
    style: { width: '100%' },
    clearable: true,
    required: true,
    multiple: false,
    options: [{
      label: $t('searchForm.optionOne'),
      value: 1
    }, {
      label: $t('searchForm.optionTwo'),
      value: 2
    }],
    optionSource: 'static',
    regList: [],
    changeTag: true,
    document: '/component/select'
  },
  {
    label: $t('searchForm.radioGroup'),
    tag: 'u-radio-group',
    tagIcon: 'radio',
    defaultValue: null,
    span: 24,
    labelWidth: null,
    style: {},
    border: false,
    required: true,
    options: [{
      label: $t('searchForm.optionOne'),
      value: 1
    }, {
      label: $t('searchForm.optionTwo'),
      value: 2
    }],
    optionSource: 'static',
    regList: [],
    changeTag: true,
    document: '/component/radio'
  },
  {
    label: $t('searchForm.checkboxGroup'),
    tag: 'u-checkbox-group',
    tagIcon: 'checkbox',
    defaultValue: null,
    span: 24,
    labelWidth: null,
    style: {},
    border: false,
    required: true,
    options: [{
      label: $t('searchForm.optionOne'),
      value: 1
    }, {
      label: $t('searchForm.optionTwo'),
      value: 2
    }],
    optionSource: 'static',
    regList: [],
    changeTag: true,
    document: '/component/checkbox'
  },
  {
    label: $t('searchForm.switch'),
    tag: 'u-switch',
    tagIcon: 'switch',
    defaultValue: 'false',
    span: 24,
    labelWidth: null,
    style: {},
    required: true,
    'activeValue': true,
    'inactiveValue': false,
    regList: [],
    changeTag: true,
    document: '/component/switch'
  },

  {
    label: $t('searchForm.datePicker'),
    tag: 'u-date-picker',
    tagIcon: 'date',
    placeholder: $t('searchForm.pleaseSelect'),
    defaultValue: null,
    type: 'date',
    span: 24,
    labelWidth: null,
    style: { width: '100%' },
    clearable: true,
    required: true,
    format: 'YYYY-MM-DD',
    'valueFormat': 'format',
    regList: [],
    changeTag: true,
    document: '/component/date-picker'
  },
  {
    label: $t('searchForm.treeSelect'),
    tag: 'u-tree-select',
    tagIcon: 'treeSelect',
    placeholder: $t('searchForm.pleaseSelect'),
    defaultValue: undefined,
    span: 24,
    labelWidth: null,
    style: { width: '100%' },
    clearable: true,
    required: true,
    multiple: false,
    treeDefaultExpandAll: false,
    options: [{
      label: $t('searchForm.treeOptionRoot'),
      value: 'hq',
      children: [
        { label: $t('searchForm.treeOptionChild1'), value: 'rd' },
        { label: $t('searchForm.treeOptionChild2'), value: 'mkt' }
      ]
    }],
    optionSource: 'static',
    regList: [],
    changeTag: true,
    document: '/component/tree-select'
  },
]

export const layoutComponents = [
  {
    layout: 'rowFormItem',
    tagIcon: 'row',
    type: 'default',
    tag: 'u-row',
    justify: 'start',
    align: 'top',
    label: $t('searchForm.rowContainer'),
    layoutTree: true,
    children: [],
    document: '/component/layout'
  },
  {
    layout: 'colFormItem',
    label: $t('searchForm.button'),
    changeTag: true,
    labelWidth: null,
    tag: 'u-button',
    tagIcon: 'button',
    span: 24,
    defaultValue: $t('searchForm.mainButton'),
    type: 'primary',
    document: '/component/button'
  }
]

// 组件rule的触发方式，无触发方式的组件不生成rule
export const trigger = {
  'u-input': 'blur',
  'u-input-number': 'blur',
  'u-select': 'change',
  'u-tree-select': 'change',
  'u-radio-group': 'change',
  'u-checkbox-group': 'change',
  'u-date-picker': 'change'
}
