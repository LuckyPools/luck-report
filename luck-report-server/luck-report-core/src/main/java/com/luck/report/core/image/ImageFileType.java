package com.luck.report.core.image;

/**
 * 允许的图片扩展名及其 MIME
 */
public enum ImageFileType {
    PNG("png", "image/png"),
    JPG("jpg", "image/jpeg"),
    JPEG("jpeg", "image/jpeg"),
    GIF("gif", "image/gif"),
    BMP("bmp", "image/bmp"),
    WEBP("webp", "image/webp"),
    SVG("svg", "image/svg+xml"),
    TIF("tif", "image/tiff"),
    TIFF("tiff", "image/tiff"),
    ICO("ico", "image/x-icon"),
    WBMP("wbmp", "image/vnd.wap.wbmp");

    private final String extension;
    private final String mimeType;

    ImageFileType(String extension, String mimeType) {
        this.extension = extension;
        this.mimeType = mimeType;
    }

    public String getExtension() {
        return extension;
    }

    public String getMimeType() {
        return mimeType;
    }
}
