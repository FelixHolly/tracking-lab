package com.trackinglab.trackingpixel;

import com.trackinglab.store.KeyedHash;

record PixelRun(int requests, PixelSighting first, KeyedHash cookie, boolean cookieReturned) {}
