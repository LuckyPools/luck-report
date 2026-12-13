package com.luck.report.core.definition.searchform.component;

import com.luck.report.core.definition.searchform.RenderContext;

public class SwitchComponent extends BaseInputComponent {
    private static final long serialVersionUID = 1L;
    private String activeValue;
    private String inactiveValue;
    private String defaultValue;

    public SwitchComponent() {}

    @Override
    public String initJs(RenderContext context) {
        return "";
    }

    public String getActiveValue() {
        return activeValue;
    }

    public void setActiveValue(String activeValue) {
        this.activeValue = activeValue;
    }

    public String getInactiveValue() {
        return inactiveValue;
    }

    public void setInactiveValue(String inactiveValue) {
        this.inactiveValue = inactiveValue;
    }

    public String getDefaultValue() {
        return defaultValue;
    }

    public void setDefaultValue(String defaultValue) {
        this.defaultValue = defaultValue;
    }
}
