package com.trackinglab.tracker;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;

class TrackerRepliesTest {

    @Test
    void thePixelIsATransparentGifThatIsNeverStored() {
        ResponseEntity<byte[]> reply = TrackerReplies.pixel(null);
        assertThat(reply.getStatusCode().value()).isEqualTo(200);
        assertThat(reply.getHeaders().getContentType()).isEqualTo(MediaType.IMAGE_GIF);
        assertThat(reply.getHeaders().getCacheControl()).isEqualTo("no-store");
        assertThat(reply.getBody()).hasSize(43);
        assertThat(new String(reply.getBody(), 0, 6, StandardCharsets.US_ASCII)).isEqualTo("GIF89a");
        assertThat(reply.getHeaders().get(HttpHeaders.SET_COOKIE)).isNull();
    }

    @Test
    void thePixelCarriesACookieWhenGiven() {
        ResponseCookie cookie = TrackerReplies.cookie("pixel_id", "abc", "/pixel.gif", Duration.ofMinutes(60));
        assertThat(TrackerReplies.pixel(cookie).getHeaders().get(HttpHeaders.SET_COOKIE))
                .containsExactly(cookie.toString());
    }

    @Test
    void theCookieIsSecureHiddenFromScriptsCrossSiteAndLastsTheLifetime() {
        ResponseCookie cookie = TrackerReplies.cookie("pixel_id", "abc", "/pixel.gif", Duration.ofMinutes(60));
        assertThat(cookie.getName()).isEqualTo("pixel_id");
        assertThat(cookie.getValue()).isEqualTo("abc");
        assertThat(cookie.getMaxAge()).isEqualTo(Duration.ofSeconds(3600));
        assertThat(cookie.getPath()).isEqualTo("/pixel.gif");
        assertThat(cookie.isSecure()).isTrue();
        assertThat(cookie.isHttpOnly()).isTrue();
        assertThat(cookie.getSameSite()).isEqualTo("None");
    }
}
