package com.trackinglab.site;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("trackinglab.sites")
record SitesProperties(@NotBlank String lab, @NotBlank String news, @NotBlank String shop, @NotBlank String tracker) {}
