package com.trackinglab.trackingpixel;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;

@JsonInclude(JsonInclude.Include.NON_NULL)
record PixelResult(
        int requests,
        String seenOn,
        Instant firstSeenAt,
        boolean sameAddress,
        boolean sameBrowser,
        boolean cookieReturned) {}
