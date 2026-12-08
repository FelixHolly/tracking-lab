package com.trackinglab.trackingpixel;

import com.trackinglab.site.SiteRole;
import com.trackinglab.store.KeyedHash;
import java.time.Instant;

record PixelSighting(SiteRole seenOn, Instant at, KeyedHash address, KeyedHash browser) {}
