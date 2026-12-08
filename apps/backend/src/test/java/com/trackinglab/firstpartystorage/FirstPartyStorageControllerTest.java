package com.trackinglab.firstpartystorage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

class FirstPartyStorageControllerTest {

    private static final String VISITS = "/api/experiments/first-party-storage/visits";
    private static final String ATTRIBUTES =
            "; Path=/api/experiments/first-party-storage; Max-Age=3600; Expires=.*; Secure; HttpOnly; SameSite=Strict";

    private final MockMvc mvc = SiteTesting.mockMvc(new FirstPartyStorageController(
            new FirstPartyStorageService(StoreTesting.factory(new FakeTicker()), new KeyedHasher()),
            StoreTesting.factory(new FakeTicker())));

    private MvcResult firstVisit() throws Exception {
        return mvc.perform(post(VISITS).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andReturn();
    }

    @Test
    void theFirstVisitSetsTheCookie() throws Exception {
        MvcResult result = mvc.perform(post(VISITS).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.visits").value(1))
                .andExpect(jsonPath("$.cookieSent").value(false))
                .andReturn();
        String setCookie = result.getResponse().getHeader("Set-Cookie");
        assertThat(setCookie).matches("^visitor=[A-Za-z0-9_-]{22}" + ATTRIBUTES + "$");
        String number = setCookie.substring(8, 30);
        String shown = JsonPath.read(result.getResponse().getContentAsString(), "$.setCookie");
        assertThat(shown).matches("^visitor=" + number + ATTRIBUTES + "$");
        assertThat(result.getResponse().getContentAsString()).contains("\"cookieId\":\"" + number + "\"");
    }

    @Test
    void aLaterVisitSetsNoCookie() throws Exception {
        String number = firstVisit().getResponse().getHeader("Set-Cookie").substring(8, 30);
        mvc.perform(post(VISITS).header("Host", "lab.localhost").cookie(new Cookie("visitor", number)))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andExpect(jsonPath("$.cookieId").value(number))
                .andExpect(jsonPath("$.visits").value(2))
                .andExpect(jsonPath("$.cookieSent").value(true))
                .andExpect(jsonPath("$.setCookie").value(startsWith("visitor=" + number + "; Path=")));
    }

    @Test
    void deleteExpiresTheCookieAndAlwaysSucceeds() throws Exception {
        String number = firstVisit().getResponse().getHeader("Set-Cookie").substring(8, 30);
        String expired = "^visitor=; Path=/api/experiments/first-party-storage; Max-Age=0; Expires=.*; Secure; HttpOnly; SameSite=Strict$";
        MvcResult withCookie = mvc.perform(
                        delete(VISITS).header("Host", "lab.localhost").cookie(new Cookie("visitor", number)))
                .andExpect(status().isNoContent())
                .andReturn();
        assertThat(withCookie.getResponse().getHeader("Set-Cookie")).matches(expired);
        MvcResult without = mvc.perform(delete(VISITS).header("Host", "lab.localhost"))
                .andExpect(status().isNoContent())
                .andReturn();
        assertThat(without.getResponse().getHeader("Set-Cookie")).matches(expired);
        mvc.perform(post(VISITS).header("Host", "lab.localhost").cookie(new Cookie("visitor", number)))
                .andExpect(jsonPath("$.visits").value(1))
                .andExpect(jsonPath("$.cookieSent").value(false));
    }

    @Test
    void notReachableOnTheTrackerHost() throws Exception {
        mvc.perform(post(VISITS).header("Host", "tracker.localhost")).andExpect(status().isNotFound());
    }
}
