package com.luck.report.config;

import com.luck.report.web.config.LuckReportProperties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

/**
 * @author jack
 * @version 1.0
 * @description: springboot2 starter 自动装配类
 * @date 2026-07-22 8:39
 */
@Import(JavaxWebConfig.class)
@EnableConfigurationProperties(LuckReportProperties.class)
@Configuration
@ComponentScan(basePackages = "com.luck.report")
@ConditionalOnProperty(prefix = "luck-report", name = "autoConfig", havingValue = "true", matchIfMissing = true)
public class LuckReportSpringBoot2AutoConfiguration {
}
