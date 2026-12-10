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

    private static final String TAB = "A".repeat(22);
    private static final String OTHER_TAB = "B".repeat(22);

    private static final Instant NOW = Instant.parse("2026-12-09T10:00:00Z");

    private final MockMvc mvc = SiteTesting.mockMvc(new CanvasFingerprintController(new CanvasFingerprintService(
            StoreTesting.factory(new FakeTicker()), new KeyedHasher(), Clock.fixed(NOW, ZoneOffset.UTC))));

    private ResultActions send(String body, String host) throws Exception {
        return mvc.perform(post(SIGHTINGS)
                .header("Host", host)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private static String body(String fingerprint, String tab) {
        return "{\"fingerprint\":\"" + fingerprint + "\",\"tab\":\"" + tab + "\"}";
    }

    private ResultActions ask(String fingerprint, String tab) throws Exception {
        return send(body(fingerprint, tab), "lab.localhost");
    }

    private ResultActions forget(String fingerprint, String tab) throws Exception {
        return mvc.perform(delete(SIGHTINGS)
                .header("Host", "lab.localhost")
                .param("fingerprint", fingerprint)
                .param("tab", tab));
    }

    private static String answer(int seenElsewhere, int fromThisTab) {
        return "{\"seenElsewhere\":" + seenElsewhere + ",\"fromThisTab\":" + fromThisTab + "}";
    }

    @Test
    void answersHowOftenThePictureWasSeenFromElsewhere() throws Exception {
        ask(PICTURE, TAB)
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andExpect(content().json(answer(0, 1), true));
        ask(PICTURE, TAB).andExpect(content().json(answer(0, 2), true));
        ask(PICTURE, OTHER_TAB).andExpect(content().json(answer(2, 1), true));
    }

    @ParameterizedTest
    @ValueSource(
            strings = {
                "{\"fingerprint\":\"abc\",\"tab\":\"AAAAAAAAAAAAAAAAAAAAAA\"}",
                "{\"fingerprint\":null,\"tab\":\"AAAAAAAAAAAAAAAAAAAAAA\"}",
                "{\"fingerprint\":42,\"tab\":\"AAAAAAAAAAAAAAAAAAAAAA\"}",
                "{\"tab\":\"AAAAAAAAAAAAAAAAAAAAAA\"}",
                "{}",
                "null",
                "[]",
                "{",
                ""
            })
    void rejectsABodyWithoutAFingerprint(String body) throws Exception {
        send(body, "lab.localhost").andExpect(status().isBadRequest());
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "short", "42", "AAAAAAAAAAAAAAAAAAAAAAA"})
    void rejectsABodyWithoutATabNumber(String tab) throws Exception {
        ask(PICTURE, tab).andExpect(status().isBadRequest());
        ask(PICTURE, TAB).andExpect(content().json(answer(0, 1), true));
    }

    @Test
    void rejectsABodyThatLeavesTheTabNumberOut() throws Exception {
        send("{\"fingerprint\":\"" + PICTURE + "\"}", "lab.localhost").andExpect(status().isBadRequest());
        send("{\"fingerprint\":\"" + PICTURE + "\",\"tab\":null}", "lab.localhost")
                .andExpect(status().isBadRequest());
        ask(PICTURE, TAB).andExpect(content().json(answer(0, 1), true));
    }

    @Test
    void refusesABodyThatIsNotDeclaredAsJson() throws Exception {
        mvc.perform(post(SIGHTINGS)
                        .header("Host", "lab.localhost")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content(body(PICTURE, OTHER_TAB)))
                .andExpect(status().isUnsupportedMediaType());
        ask(PICTURE, TAB).andExpect(content().json(answer(0, 1), true));
    }

    @Test
    void rejectsAnOversizedFingerprint() throws Exception {
        ask("a".repeat(100_000), TAB).andExpect(status().isBadRequest());
    }

    @Test
    void forgettingTakesTheSightingsOfThatTabOff() throws Exception {
        ask(PICTURE, TAB);
        ask(PICTURE, TAB);
        ask(PICTURE, OTHER_TAB);
        forget(PICTURE, TAB).andExpect(status().isNoContent()).andExpect(content().string(""));
        ask(PICTURE, OTHER_TAB).andExpect(content().json(answer(0, 2), true));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "abc", "-3", "AAAAAAAAAAAAAAAAAAAAAAA"})
    void forgettingNonsenseStillAnswersWithoutContent(String nonsense) throws Exception {
        ask(PICTURE, TAB);
        forget(PICTURE, nonsense).andExpect(status().isNoContent());
        forget(nonsense, TAB).andExpect(status().isNoContent());
        mvc.perform(delete(SIGHTINGS).header("Host", "lab.localhost")).andExpect(status().isNoContent());
        ask(PICTURE, OTHER_TAB).andExpect(content().json(answer(1, 1), true));
    }

    @ParameterizedTest
    @ValueSource(strings = {"news.localhost", "shop.localhost", "tracker.localhost"})
    void isNotServedOnTheOtherSites(String host) throws Exception {
        send(body(PICTURE, OTHER_TAB), host).andExpect(status().isNotFound());
        ask(PICTURE, TAB).andExpect(content().json(answer(0, 1), true));
    }
}
