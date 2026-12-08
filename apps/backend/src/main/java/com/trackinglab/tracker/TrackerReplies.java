package com.trackinglab.tracker;

import com.trackinglab.site.SitePages;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;

public final class TrackerReplies {

    private static final byte[] TRANSPARENT_GIF =
            Base64.getDecoder().decode("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==");
    private static final MediaType JAVASCRIPT = new MediaType("text", "javascript", StandardCharsets.UTF_8);

    private TrackerReplies() {}

    public static ResponseEntity<byte[]> pixel(ResponseCookie cookie) {
        ResponseEntity.BodyBuilder reply =
                ResponseEntity.ok().contentType(MediaType.IMAGE_GIF).cacheControl(CacheControl.noStore());
        if (cookie != null) {
            reply.header(HttpHeaders.SET_COOKIE, cookie.toString());
        }
        return reply.body(TRANSPARENT_GIF.clone());
    }

    public static ResponseEntity<String> script(String name) {
        return ResponseEntity.ok()
                .contentType(JAVASCRIPT)
                .cacheControl(CacheControl.noStore())
                .body(SitePages.read("tracker/" + name + ".js"));
    }

    // SameSite=None: the cookie has to travel on requests that other sites' pages send to the tracker.
    public static ResponseCookie cookie(String name, String value, String path, Duration lifetime) {
        return ResponseCookie.from(name, value)
                .maxAge(lifetime)
                .path(path)
                .secure(true)
                .httpOnly(true)
                .sameSite("None")
                .build();
    }
}
