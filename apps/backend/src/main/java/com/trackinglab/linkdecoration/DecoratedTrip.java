package com.trackinglab.linkdecoration;

import com.trackinglab.store.KeyedHash;

record DecoratedTrip(int newsReports, KeyedHash sent, int shopReports, boolean knownArrived, boolean unknownArrived) {}
