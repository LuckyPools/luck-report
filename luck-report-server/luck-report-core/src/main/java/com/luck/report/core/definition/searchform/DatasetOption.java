package com.luck.report.core.definition.searchform;

import java.io.Serializable;
import java.util.List;

/**
 * 数据集选项绑定配置（查询组件选项来源为数据集时使用）
 *
 * @author luckyPools
 * @since 2026年08月31日
 */
public class DatasetOption implements Serializable {
    private static final long serialVersionUID = 1L;

    private String datasourceName;
    private String datasetName;
    private String labelField;
    private String valueField;
    private String parentField;
    private List<DatasetParam> datasetParams;

    public DatasetOption() {}

    public String getDatasourceName() {
        return datasourceName;
    }

    public void setDatasourceName(String datasourceName) {
        this.datasourceName = datasourceName;
    }

    public String getDatasetName() {
        return datasetName;
    }

    public void setDatasetName(String datasetName) {
        this.datasetName = datasetName;
    }

    public String getLabelField() {
        return labelField;
    }

    public void setLabelField(String labelField) {
        this.labelField = labelField;
    }

    public String getValueField() {
        return valueField;
    }

    public void setValueField(String valueField) {
        this.valueField = valueField;
    }

    public String getParentField() {
        return parentField;
    }

    public void setParentField(String parentField) {
        this.parentField = parentField;
    }

    public List<DatasetParam> getDatasetParams() {
        return datasetParams;
    }

    public void setDatasetParams(List<DatasetParam> datasetParams) {
        this.datasetParams = datasetParams;
    }

}
