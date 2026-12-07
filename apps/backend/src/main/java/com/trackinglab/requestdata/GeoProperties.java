package com.trackinglab.requestdata;

import java.nio.file.Path;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("trackinglab.geo")
record GeoProperties(Path cityDatabase, Path asnDatabase) {}
