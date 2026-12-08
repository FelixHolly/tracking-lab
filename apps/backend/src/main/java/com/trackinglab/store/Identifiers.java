package com.trackinglab.store;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.regex.Pattern;

public final class Identifiers {

    private static final Pattern FORMAT = Pattern.compile("[A-Za-z0-9_-]{22}");
    private static final SecureRandom RANDOM = new SecureRandom();

    private Identifiers() {}

    public static String random() {
        byte[] bytes = new byte[16];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static boolean isIdentifier(String value) {
        return value != null && FORMAT.matcher(value).matches();
    }
}
