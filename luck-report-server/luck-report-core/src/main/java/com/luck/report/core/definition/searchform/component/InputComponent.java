package com.luck.report.core.definition.searchform.component;

import com.luck.report.core.definition.searchform.RenderContext;


public class InputComponent extends BaseInputComponent {
    private static final long serialVersionUID = 1L;
    private String placeholder;
    private boolean clearable;
    private String defaultValue;

    /**
     * 默认无参构造器
     */
    public InputComponent() {}

    @Override
    public String initJs(RenderContext context) {
        return "";
    }

    public String getPlaceholder() {
        return placeholder;
    }

    public void setPlaceholder(String placeholder) {
        this.placeholder = placeholder;
    }

    public boolean isClearable() {
        return clearable;
    }

    public void setClearable(boolean clearable) {
        this.clearable = clearable;
    }

    public String getDefaultValue() {
        return defaultValue;
    }

    public void setDefaultValue(String defaultValue) {
        this.defaultValue = defaultValue;
    }
}
