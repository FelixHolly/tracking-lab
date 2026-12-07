package com.trackinglab.requestdata;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
record RequestData(
        String ipAddress,
        String ipVersion,
        String city,
        String countryCode,
        String network,
        String userAgent,
        String acceptLanguage,
        boolean globalPrivacyControl) {}
