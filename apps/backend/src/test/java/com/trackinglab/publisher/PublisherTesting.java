package com.trackinglab.publisher;

import com.trackinglab.site.SiteTesting;

public final class PublisherTesting {

    private PublisherTesting() {}

    public static TripLinks links() {
        return new TripLinks(SiteTesting.sites());
    }
}
