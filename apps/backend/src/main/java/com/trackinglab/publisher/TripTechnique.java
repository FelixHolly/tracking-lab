package com.trackinglab.publisher;

/** An experiment that sends the visitor through the demo news site and the demo shop. */
public interface TripTechnique {

    String id();

    boolean isLive(String runId);
}
