package com.trackinglab.canvasfingerprint;

/** The start of the count is given in milliseconds, so a browser can tell one hour's count from the next. */
record CanvasAnswer(int seenBefore, long since) {}
