package com.trackinglab.canvasfingerprint;

import com.trackinglab.store.KeyedHash;
import java.time.Instant;

/** What one tab added to the count of a picture that began at the given time. */
record CanvasTabSightings(int count, Instant since, KeyedHash picture) {}
