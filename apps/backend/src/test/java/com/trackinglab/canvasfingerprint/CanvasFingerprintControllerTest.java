package com.trackinglab.canvasfingerprint;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

class CanvasFingerprintControllerTest {

    private static final String SIGHTINGS = "/api/experiments/canvas-fingerprint/sightings";
    private static final String PICTURE = "0123456789abcdef".repeat(4);

    private static final Instant NOW = Instant.parse("2026-12-09T10:00:00Z");
    private static final String SINCE = String.valueOf(NOW.toEpochMilli());

    private final MockMvc mvc = SiteTesting.mockMvc(new CanvasFingerprintController(new CanvasFingerprintService(
            StoreTesting.factory(new FakeTicker()), new KeyedHasher(), Clock.fixed(NOW, ZoneOffset.UTC))));

    private ResultActions ask(String body, String host) throws Exception {
        return mvc.perform(post(SIGHTINGS)
                .header("Host", host)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private ResultActions ask(String fingerprint) throws Exception {
        return ask("{\"fingerprint\":\"" + fingerprint + "\"}", "lab.localhost");
    }

    @Test
    void answersHowOftenThePictureWasSeenBefore() throws Exception {
        ask(PICTURE)
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andExpect(content().json("{\"seenBefore\":0,\"since\":" + SINCE + "}", true));
        ask(PICTURE).andExpect(content().json("{\"seenBefore\":1,\"since\":" + SINCE + "}", true));
    }

    @ParameterizedTest
    @ValueSource(
            strings = {
                "{\"fingerprint\":\"abc\"}",
                "{\"fingerprint\":null}",
                "{\"fingerprint\":42}",
                "{}",
                "null",
                "[]",
                "{",
                ""
            })
    void rejectsABodyWithoutAFingerprint(String body) throws Exception {
        ask(body, "lab.localhost").andExpect(status().isBadRequest());
    }

    @Test
    void refusesABodyThatIsNotDeclaredAsJson() throws Exception {
        mvc.perform(post(SIGHTINGS)
                        .header("Host", "lab.localhost")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("{\"fingerprint\":\"" + PICTURE + "\"}"))
                .andExpect(status().isUnsupportedMediaType());
        ask(PICTURE).andExpect(content().json("{\"seenBefore\":0,\"since\":" + SINCE + "}", true));
    }

    @Test
    void rejectsAnOversizedFingerprint() throws Exception {
        ask("a".repeat(100_000)).andExpect(status().isBadRequest());
    }

    @Test
    void forgettingTakesTheSightingsOff() throws Exception {
        ask(PICTURE);
        ask(PICTURE);
        mvc.perform(delete(SIGHTINGS)
                        .header("Host", "lab.localhost")
                        .param("fingerprint", PICTURE)
                        .param("since", SINCE)
                        .param("sightings", "2"))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));
        ask(PICTURE).andExpect(content().json("{\"seenBefore\":0,\"since\":" + SINCE + "}", true));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "abc", "-3", "2.5", "99999999999999999999", "-9223372036854775807"})
    void forgettingNonsenseStillAnswersWithoutContent(String sightings) throws Exception {
        ask(PICTURE);
        mvc.perform(delete(SIGHTINGS)
                        .header("Host", "lab.localhost")
                        .param("fingerprint", PICTURE)
                        .param("since", SINCE)
                        .param("sightings", sightings))
                .andExpect(status().isNoContent());
        mvc.perform(delete(SIGHTINGS)
                        .header("Host", "lab.localhost")
                        .param("fingerprint", PICTURE)
                        .param("since", sightings)
                        .param("sightings", "1"))
                .andExpect(status().isNoContent());
        mvc.perform(delete(SIGHTINGS).header("Host", "lab.localhost")).andExpect(status().isNoContent());
        ask(PICTURE).andExpect(content().json("{\"seenBefore\":1,\"since\":" + SINCE + "}", true));
    }

    @ParameterizedTest
    @ValueSource(strings = {"news.localhost", "shop.localhost", "tracker.localhost"})
    void isNotServedOnTheOtherSites(String host) throws Exception {
        ask("{\"fingerprint\":\"" + PICTURE + "\"}", host).andExpect(status().isNotFound());
        ask(PICTURE).andExpect(content().json("{\"seenBefore\":0,\"since\":" + SINCE + "}", true));
    }
}
