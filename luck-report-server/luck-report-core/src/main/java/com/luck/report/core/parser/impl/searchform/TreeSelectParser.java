package com.luck.report.core.parser.impl.searchform;

import com.luck.report.core.definition.searchform.component.TreeSelectComponent;
import org.dom4j.Element;

public class TreeSelectParser implements FormParser<TreeSelectComponent> {
    @Override
    public TreeSelectComponent parse(Element element) {
        TreeSelectComponent treeSelect = new TreeSelectComponent();
        treeSelect.setLabel(FormParserUtils.parseStringAttribute(element.attributeValue("label")));
        treeSelect.setPlaceholder(FormParserUtils.parseStringAttribute(element.attributeValue("placeholder")));
        treeSelect.setStyle(FormParserUtils.parseStyle(element.attributeValue("style")));
        treeSelect.setTag(FormParserUtils.parseStringAttribute(element.attributeValue("tag")));
        treeSelect.setTagIcon(FormParserUtils.parseStringAttribute(element.attributeValue("tagIcon")));

        treeSelect.setMultiple(FormParserUtils.parseBooleanAttribute(element.attributeValue("multiple")));
        treeSelect.setClearable(FormParserUtils.parseBooleanAttribute(element.attributeValue("clearable")));

        treeSelect.setSpan(FormParserUtils.parseIntAttribute(element.attributeValue("span")));
        treeSelect.setLabelWidth(FormParserUtils.parseStringAttribute(element.attributeValue("labelWidth")));

        treeSelect.setRequired(FormParserUtils.parseBooleanAttribute(element.attributeValue("required")));
        treeSelect.setRegList(FormParserUtils.parseStringList(element.attributeValue("regList")));
        treeSelect.setChangeTag(FormParserUtils.parseBooleanAttribute(element.attributeValue("changeTag")));

        treeSelect.setDocument(FormParserUtils.parseStringAttribute(element.attributeValue("document")));
        treeSelect.setFormId(FormParserUtils.parseStringAttribute(element.attributeValue("formId")));
        treeSelect.setRenderKey(FormParserUtils.parseStringAttribute(element.attributeValue("renderKey")));
        treeSelect.setVModel(FormParserUtils.parseStringAttribute(element.attributeValue("vModel")));
        treeSelect.setDefaultValue(FormParserUtils.parseMultiValueAttribute(element.attributeValue("defaultValue")));
        treeSelect.setLayout(FormParserUtils.parseStringAttribute(element.attributeValue("layout")));
        treeSelect.setOptionSource(FormParserUtils.parseStringAttribute(element.attributeValue("optionSource")));
        treeSelect.setDatasetOption(FormParserUtils.parseDatasetOption(element));

        Boolean treeDefaultExpandAll = FormParserUtils.parseBooleanAttribute(element.attributeValue("treeDefaultExpandAll"));
        if (treeDefaultExpandAll != null) {
            treeSelect.setTreeDefaultExpandAll(treeDefaultExpandAll);
        }

        treeSelect.setOptions(FormParserUtils.parseOptions(element));
        return treeSelect;
    }

    @Override
    public boolean support(String name) {
        return name.equals("tree-select");
    }
}
