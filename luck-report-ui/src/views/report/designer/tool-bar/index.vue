<template>
  <div class="ud-toolbar" :style="toolbarStyle" ref="toolbar">
    <div class="ud-toolbar-title">
      <PreviewTool ref="previewTool" />
      <PreviewPageTool ref="previewPageTool" />
      <span class="tool-divider"></span>
      <SaveTool ref="saveTool" />
      <SaveAsTool ref="saveAsTool" />
      <span class="tool-divider"></span>
      <OpenTool ref="openTool" />
      <ImportTool ref="importTool" />
      <span class="tool-divider"></span>
      <UndoTool ref="undoTool" />
      <RedoTool ref="redoTool" />
      <span class="tool-divider"></span>
      <PrintLineTool ref="printLineTool" />
      <SearchFormSwitchTool ref="searchFormSwitchTool" />
      <span class="tool-divider"></span>
      <SettingsTool ref="settingsTool" />
      <HelpTool ref="helpTool" />
      <div class="file-info">
        {{ fileName }}
      </div>
    </div>
    <div class="ud-toolbar-content">
      <div class="toolbar-box">
        <FontFamilyTool ref="fontFamilyTool" class="font-family-tool tool-dropdown" :selectedCells="selectedCells" />
        <FontSizeTool ref="fontSizeTool" class="font-size-tool tool-dropdown" :selectedCells="selectedCells" />
        <span class="tool-divider"></span>
        <AlignLeftTool ref="alignLeftTool" class="tool-dropdown-compact" :selectedCells="selectedCells" />
        <AlignTopTool ref="alignTool" class="tool-dropdown-compact" :selectedCells="selectedCells" />
        <span class="tool-divider"></span>
        <BoldTool ref="boldTool" :selectedCells="selectedCells" />
        <ItalicTool ref="italicTool" :selectedCells="selectedCells" />
        <UnderlineTool ref="underlineTool" :selectedCells="selectedCells" />
        <span class="tool-divider"></span>
        <FontColorTool ref="fontColorTool" :selectedCells="selectedCells" />
        <BgColorTool ref="bgColorTool" :selectedCells="selectedCells" />
        <span class="tool-divider"></span>
        <BorderTool ref="borderTool" class="tool-dropdown-compact" :selectedCells="selectedCells" />
        <FreezeTool ref="freezeTool" class="tool-dropdown-compact" />
        <MergeTool ref="mergeTool" :selectedCells="selectedCells" />
        <span class="tool-divider"></span>
        <CrosstabTool ref="crosstabTool" :selectedCells="selectedCells" />
        <ImageTool ref="imageTool" :selectedCells="selectedCells" />
        <ChartTool ref="chartTool" class="tool-dropdown-compact" :selectedCells="selectedCells" />
        <ZxingTool ref="zxingTool" class="tool-dropdown-compact" :selectedCells="selectedCells" />
      </div>
    </div>
  </div>
</template>

<script>
import ImportTool from '@/views/report/designer/tool-bar/import-tool/index.vue';
import SaveTool from '@/views/report/designer/tool-bar/save-tool/index.vue';
import SaveAsTool from '@/views/report/designer/tool-bar/save-as-tool/index.vue';
import PreviewTool from '@/views/report/designer/tool-bar/preview-tool/index.vue';
import PreviewPageTool from '@/views/report/designer/tool-bar/preview-page-tool/index.vue';
import OpenTool from '@/views/report/designer/tool-bar/open-tool/index.vue';
import UndoTool from '@/views/report/designer/tool-bar/undo-tool/index.vue';
import RedoTool from '@/views/report/designer/tool-bar/redo-tool/index.vue';
import PrintLineTool from '@/views/report/designer/tool-bar/print-line-tool/index.vue';
import AlignLeftTool from '@/views/report/designer/tool-bar/align-left-tool/index.vue';
import AlignTopTool from '@/views/report/designer/tool-bar/align-tool/index.vue';
import MergeTool from '@/views/report/designer/tool-bar/merge-tool/index.vue';
import FreezeTool from '@/views/report/designer/tool-bar/freeze-tool/index.vue';
import FontFamilyTool from '@/views/report/designer/tool-bar/font-family-tool/index.vue';
import FontSizeTool from '@/views/report/designer/tool-bar/font-size-tool/index.vue';
import BoldTool from '@/views/report/designer/tool-bar/bold-tool/index.vue';
import ItalicTool from '@/views/report/designer/tool-bar/italic-tool/index.vue';
import UnderlineTool from '@/views/report/designer/tool-bar/underline-tool/index.vue';
import BgColorTool from '@/views/report/designer/tool-bar/bg-color-tool/index.vue';
import FontColorTool from '@/views/report/designer/tool-bar/font-color-tool/index.vue';
import CrosstabTool from '@/views/report/designer/tool-bar/crosstab-tool/index.vue';
import ImageTool from '@/views/report/designer/tool-bar/image-tool/index.vue';
import ChartTool from '@/views/report/designer/tool-bar/chart-tool/index.vue';
import ZxingTool from '@/views/report/designer/tool-bar/zxing-tool/index.vue';
import SearchFormSwitchTool from '@/views/report/designer/tool-bar/search-form-switch-tool/index.vue';
import SettingsTool from '@/views/report/designer/tool-bar/settings-tool/index.vue';
import HelpTool from '@/views/report/designer/tool-bar/help-tool/index.vue';
import BorderTool from "@/views/report/designer/tool-bar/border-tool/index.vue";

export default {
  name: 'TopToolBar',
  components: {
    BorderTool,
    ImportTool,
    SaveTool,
    SaveAsTool,
    PreviewTool,
    PreviewPageTool,
    OpenTool,
    UndoTool,
    RedoTool,
    PrintLineTool,
    AlignLeftTool,
    AlignTopTool,
    MergeTool,
    FreezeTool,
    FontFamilyTool,
    FontSizeTool,
    BoldTool,
    ItalicTool,
    UnderlineTool,
    FontColorTool,
    BgColorTool,
    CrosstabTool,
    ImageTool,
    ChartTool,
    ZxingTool,
    SearchFormSwitchTool,
    SettingsTool,
    HelpTool
  },
  props: {
    selectedCells: {
      type: Object,
      default: () => ({
        rowIndex: null,
        colIndex: null,
        row2Index: null,
        col2Index: null
      })
    }
  },
  computed: {
    /**
     * 获取context
     */
    context: function() {
      return this.$store.getters['report/getContext'] || {}
    },

    /**
     * 获取fileName
     */
    fileName: function() {
      const fileName = this.$store.getters['report/getFileName']
      if(fileName){
        return decodeURIComponent(fileName);
      }else{
        return 'Blank';
      }
    }
  },
  watch: {
    fileName: {
      handler(val) {
        document.title = val;
      },
      immediate: true
    }
  },
  data() {
    return {
      toolbarStyle: {
        position: 'relative',
      }
    };
  },
  methods: {
  }
};
</script>

<style scoped>
.ud-toolbar{
  --tool-button-width: 38px;
  --tool-button-margin-x: 2px;
  --tool-divider-margin-x: 8px;
  --tool-divider-width: 1px;
  --tool-button-slot: calc(var(--tool-button-width) + 2 * var(--tool-button-margin-x));
  --tool-dropdown-width: calc(2 * var(--tool-button-slot) + (2 * var(--tool-divider-margin-x) + var(--tool-divider-width)) / 2);
  width: 100%;
  z-index: 10000;
}

.ud-toolbar-title{
  width: 100%;
  height: 50px;
  background-color: #00554a;
  color: white;
  display: flex;
  align-items: center;
}

.ud-toolbar-content{
  background-color: #f3f5f7;
}

.toolbar-box{
  background-color: white;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,.2);
}

.file-info{
  line-height: 50px;
  font-size: 14px;
  margin-left: 120px;
}

.tool-button{
  font-size: 16px;
  width: var(--tool-button-width);
  box-sizing: border-box;
  margin: 7px var(--tool-button-margin-x);
}

.tool-divider{
  display: inline-block;
  width: 0;
  height: 20px;
  margin: 0 var(--tool-divider-margin-x);
  border-left: var(--tool-divider-width) solid rgb(0 0 0 / 10%);
  vertical-align: middle;
  flex-shrink: 0;
}

.ud-toolbar-title .tool-divider{
  border-left-color: rgb(255 255 255 / 25%);
}

.tool-dropdown{
  width: var(--tool-dropdown-width);
}

.tool-dropdown ::v-deep .dropdown-buttons,
.tool-dropdown ::v-deep .u-button{
  width: 100%;
  box-sizing: border-box;
}

.tool-dropdown-compact{
  width: var(--tool-button-width);
  margin: 0 var(--tool-button-margin-x);
}

.tool-dropdown-compact ::v-deep .dropdown-buttons{
  width: 100%;
  box-sizing: border-box;
}

.tool-dropdown-compact ::v-deep .u-button{
  width: 100%;
  box-sizing: border-box;
  padding: 0 2px;
}

.tool-dropdown-compact ::v-deep .caret{
  margin-left: 2px;
}

.font-family-tool ::v-deep .dropdown-buttons .button-text,
.font-size-tool ::v-deep .dropdown-buttons .button-text{
  width: calc(100% - 16px);
}

.tool-button:hover {
  background-color: rgb(0 119 103 / 70%) !important
}

.info-button{
  font-size: 16px;
  margin: 2px 0;
  border: none;
}

button.info-button{
  width: 36px;
  box-sizing: border-box;
  padding: 0;
  margin: 2px 3px;
}

</style>
