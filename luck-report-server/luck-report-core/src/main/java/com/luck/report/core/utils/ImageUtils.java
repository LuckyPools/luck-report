/*******************************************************************************
 * Copyright 2017 Bstek
 *
 * Licensed under the Apache License, Version 2.0 (the "License"); you may not
 * use this file except in compliance with the License.  You may obtain a copy
 * of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.  See the
 * License for the specific language governing permissions and limitations under
 * the License.
 ******************************************************************************/
package com.luck.report.core.utils;

import com.luck.report.core.Utils;
import com.luck.report.core.exception.ReportComputeException;
import com.luck.report.core.image.ChartImageProcessor;
import com.luck.report.core.image.ImageFileType;
import com.luck.report.core.image.ImageProcessor;
import com.luck.report.core.image.ImageType;
import com.luck.report.core.image.StaticImageProcessor;
import com.luck.report.core.model.Image;
import org.apache.commons.io.IOUtils;
import org.springframework.context.ApplicationContext;

import javax.imageio.ImageIO;
import java.awt.AlphaComposite;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Base64;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.logging.Logger;

/**
 * @author Jacky.gao
 * @since 2017年3月20日
 */
public class ImageUtils {
    /**
     * 内置默认图 classpath
     */
    public static final String IMAGE_NOT_EXIST_PATH = "classpath:images/image-not-exist.jpg";

    private static final Logger log = Logger.getGlobal();

    private static final Map<String, ImageFileType> IMAGE_FILE_TYPE_BY_EXTENSION;

    private static Map<ImageType, ImageProcessor<?>> imageProcessorMap = new HashMap<ImageType, ImageProcessor<?>>();

    static {
        Map<String, ImageFileType> byExtension = new HashMap<String, ImageFileType>();
        for (ImageFileType type : ImageFileType.values()) {
            byExtension.put(type.getExtension(), type);
        }
        IMAGE_FILE_TYPE_BY_EXTENSION = Collections.unmodifiableMap(byExtension);

        StaticImageProcessor staticImageProcessor = new StaticImageProcessor();
        imageProcessorMap.put(ImageType.image, staticImageProcessor);
        ChartImageProcessor chartImageProcessor = new ChartImageProcessor();
        imageProcessorMap.put(ImageType.chart, chartImageProcessor);
    }

    public static InputStream base64DataToInputStream(String base64Data) {
        byte[] bytes = Base64.getDecoder().decode(base64Data);
        return new ByteArrayInputStream(bytes);
    }

    /**
     * 从路径提取扩展名（小写、不含点）；忽略 query/fragment，无法解析返回 null
     */
    public static String extractExtension(String path) {
        if (path == null) {
            return null;
        }
        String cleaned = path.trim();
        if (cleaned.isEmpty()) {
            return null;
        }
        int query = cleaned.indexOf('?');
        if (query >= 0) {
            cleaned = cleaned.substring(0, query);
        }
        int hash = cleaned.indexOf('#');
        if (hash >= 0) {
            cleaned = cleaned.substring(0, hash);
        }
        int slash = Math.max(cleaned.lastIndexOf('/'), cleaned.lastIndexOf('\\'));
        String name = slash >= 0 ? cleaned.substring(slash + 1) : cleaned;
        int dot = name.lastIndexOf('.');
        if (dot < 0 || dot == name.length() - 1) {
            return null;
        }
        return name.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    /**
     * 按扩展名查找图片类型，未知返回 null
     */
    public static ImageFileType getImageFileTypeByExtension(String extension) {
        if (extension == null || extension.isEmpty()) {
            return null;
        }
        return IMAGE_FILE_TYPE_BY_EXTENSION.get(extension.toLowerCase(Locale.ROOT));
    }

    /**
     * 从路径解析图片类型，无法解析返回 null
     */
    public static ImageFileType getImageFileType(String path) {
        return getImageFileTypeByExtension(extractExtension(path));
    }

    /**
     * data URI 用 MIME：内容确为 SVG 时用 svg+xml，否则与编码结果一致为 image/png
     */
    public static String getMimeType(String path, String base64Data) {
        if (getImageFileType(path) == ImageFileType.SVG && isSvgBase64(base64Data)) {
            return ImageFileType.SVG.getMimeType();
        }
        return ImageFileType.PNG.getMimeType();
    }

    /**
     * 校验图片路径扩展名，非法则抛出
     */
    public static void validatePath(String path) {
        if (getImageFileType(path) == null) {
            throw new ReportComputeException("Only image file extensions are allowed for image path: " + path);
        }
    }

    /**
     * 拼图片存储根下本地路径，normalize 后不得逃出根目录
     */
    public static Path buildLocalPath(String baseWebPath, String userPath) {
        if (baseWebPath == null || baseWebPath.isEmpty()) {
            throw new ReportComputeException("Image store path is unavailable for local image loading.");
        }
        if (userPath == null || userPath.isEmpty()) {
            throw new ReportComputeException("Image path is empty.");
        }
        Path base = Paths.get(baseWebPath).toAbsolutePath().normalize();
        String relative = userPath.startsWith("/") ? userPath.substring(1) : userPath;
        Path localPath = base.resolve(relative).normalize();
        if (!localPath.startsWith(base)) {
            throw new ReportComputeException("Image path escapes image store root: " + userPath);
        }
        return localPath;
    }

    /**
     * 将base64编码的图片按指定宽高缩放后返回新的base64数据
     *
     * @param base64Data 纯base64数据（不含data:image/xxx;base64,前缀）
     * @param width 目标宽度，0或负数表示不缩放该边
     * @param height 目标高度，0或负数表示不缩放该边
     * @return 缩放后的base64数据（统一输出PNG格式）
     */
    public static String scaleBase64Image(String base64Data, int width, int height) {
        if (width <= 0 && height <= 0) {
            return base64Data;
        }
        try {
            InputStream input = base64DataToInputStream(base64Data);
            BufferedImage srcImage = ImageIO.read(input);
            IOUtils.closeQuietly(input);
            if (srcImage == null) {
                throw new ReportComputeException("Image data is not a decodable image format.");
            }
            return Base64.getEncoder().encodeToString(scaleImageBytes(srcImage, width, height));
        } catch (ReportComputeException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ReportComputeException(ex);
        }
    }

    @SuppressWarnings("unchecked")
    public static String getImageBase64Data(ImageType type, Object data, int width, int height) {
        ImageProcessor<Object> targetProcessor = (ImageProcessor<Object>) imageProcessorMap.get(type);
        if (targetProcessor == null) {
            throw new ReportComputeException("Unknow image type :" + type);
        }
        InputStream inputStream = null;
        try {
            inputStream = targetProcessor.getImage(data);
            byte[] raw = IOUtils.toByteArray(inputStream);
            String encoded = encodeImageBytes(raw, width, height);
            return encoded;
        } catch (ReportComputeException ex) {
            log.warning("Image [" + data + "] invalid, use default image. cause=" + ex.getMessage());
            return getDefaultImageBase64(width, height);
        } catch (Exception ex) {
            throw new ReportComputeException(ex);
        } finally {
            IOUtils.closeQuietly(inputStream);
        }
    }

    /**
     * 将内置默认图编码为 base64
     */
    private static String getDefaultImageBase64(int width, int height) {
        InputStream defaultImage = null;
        try {
            ApplicationContext applicationContext = Utils.getApplicationContext();
            if (applicationContext == null) {
                throw new ReportComputeException("ApplicationContext is unavailable for default image.");
            }
            defaultImage = applicationContext.getResource(IMAGE_NOT_EXIST_PATH).getInputStream();
            byte[] raw = IOUtils.toByteArray(defaultImage);
            return encodeImageBytes(raw, width, height);
        } catch (ReportComputeException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ReportComputeException(ex);
        } finally {
            IOUtils.closeQuietly(defaultImage);
        }
    }

    private static String encodeImageBytes(byte[] raw, int width, int height) throws Exception {
        if (raw == null || raw.length == 0) {
            throw new ReportComputeException("Image data is not a decodable image format.");
        }
        BufferedImage inputImage = ImageIO.read(new ByteArrayInputStream(raw));
        if (inputImage == null) {
            if (isSvgData(raw)) {
                return Base64.getEncoder().encodeToString(raw);
            }
            throw new ReportComputeException("Image data is not a decodable image format.");
        }
        return Base64.getEncoder().encodeToString(scaleImageBytes(inputImage, width, height));
    }

    /**
     * 导出绘制尺寸：优先使用 Image 声明宽高，未声明（&lt;=0）则用图片像素。
     *
     * @param img 报表图片对象，可为 null
     * @param bufferedImage 已解码的位图
     * @return [width, height]，单位像素
     */
    public static int[] resolveExportSize(Image img, BufferedImage bufferedImage) {
        int naturalW = Math.max(1, bufferedImage.getWidth());
        int naturalH = Math.max(1, bufferedImage.getHeight());
        int w = img != null && img.getWidth() > 0 ? img.getWidth() : naturalW;
        int h = img != null && img.getHeight() > 0 ? img.getHeight() : naturalH;
        return new int[]{w, h};
    }

    /**
     * 按请求宽高缩放；某一边 &lt;=0 时保留源图对应边。
     */
    private static byte[] scaleImageBytes(BufferedImage srcImage, int width, int height) throws Exception {
        int srcWidth = srcImage.getWidth();
        int srcHeight = srcImage.getHeight();
        int targetWidth = width > 0 ? width : srcWidth;
        int targetHeight = height > 0 ? height : srcHeight;
        if (targetWidth == srcWidth && targetHeight == srcHeight) {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(srcImage, "png", baos);
            return baos.toByteArray();
        }
        BufferedImage scaledImage = new BufferedImage(targetWidth, targetHeight, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = scaledImage.createGraphics();
        try {
            g.setComposite(AlphaComposite.SrcOver);
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g.drawImage(srcImage, 0, 0, targetWidth, targetHeight, null);
        } finally {
            g.dispose();
        }
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(scaledImage, "png", baos);
        return baos.toByteArray();
    }

    /**
     * base64 内容是否为 SVG（只解码文件头）
     */
    private static boolean isSvgBase64(String base64Data) {
        if (base64Data == null || base64Data.isEmpty()) {
            return false;
        }
        try {
            String chunk = base64Data.length() > 400 ? base64Data.substring(0, 400) : base64Data;
            int pad = chunk.length() % 4;
            if (pad != 0) {
                chunk = chunk.substring(0, chunk.length() - pad);
            }
            if (chunk.isEmpty()) {
                return false;
            }
            return isSvgData(Base64.getDecoder().decode(chunk));
        } catch (RuntimeException ex) {
            return false;
        }
    }

    /**
     * 是否为 SVG 文本（ImageIO 无法按位图解码）
     */
    private static boolean isSvgData(byte[] raw) {
        if (raw == null || raw.length < 4) {
            return false;
        }
        int len = Math.min(raw.length, 256);
        String head = new String(raw, 0, len, StandardCharsets.UTF_8).trim().toLowerCase(Locale.ROOT);
        return (head.startsWith("<?xml") && head.contains("<svg")) || head.startsWith("<svg");
    }
}
