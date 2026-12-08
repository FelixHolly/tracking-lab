package com.trackinglab.thirdpartycookie;

import com.trackinglab.store.KeyedHash;

/** What the tracker noticed on one site: the cookie it handed out there and the one that came back. */
record SiteSighting(int requests, KeyedHash issued, KeyedHash arrived) {

    static final SiteSighting NONE = new SiteSighting(0, null, null);
}
