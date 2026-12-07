package com.trackinglab.etag;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

class EtagControllerTest {

    private static final String RESOURCE = "/api/experiments/etag/resource";
    private static final String SIGHTINGS = "/api/experiments/etag/sightings";

    private final MockMvc mvc = SiteTesting.mockMvc(
            new EtagController(new EtagService(StoreTesting.factory(new FakeTicker()), new KeyedHasher())));

    private String firstValidator() throws Exception {
        MvcResult result = mvc.perform(get(RESOURCE).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andReturn();
        return result.getResponse().getHeader("ETag");
    }

    private static String tokenOf(String validator) {
        return validator.substring(1, validator.length() - 1);
    }

    @Test
    void firstRequestStoresAValidator() throws Exception {
        MvcResult result = mvc.perform(get(RESOURCE).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-cache, private"))
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andReturn();
        String validator = result.getResponse().getHeader("ETag");
        assertThat(validator).matches("^\"[A-Za-z0-9_-]{22}\"$");
        assertThat(result.getResponse().getContentAsString())
                .isEqualTo("{\"token\":\"" + tokenOf(validator) + "\"}");
    }

    @Test
    void revalidationIsNotModified() throws Exception {
        String validator = firstValidator();
        mvc.perform(get(RESOURCE).header("Host", "lab.localhost").header("If-None-Match", validator))
                .andExpect(status().isNotModified())
                .andExpect(header().string("ETag", validator))
                .andExpect(header().string("Cache-Control", "no-cache, private"))
                .andExpect(content().string(""));
    }

    @Test
    void sightingsReportVisits() throws Exception {
        String validator = firstValidator();
        mvc.perform(get(RESOURCE).header("Host", "lab.localhost").header("If-None-Match", validator));
        mvc.perform(get(SIGHTINGS).param("token", tokenOf(validator)).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.visits").value(2))
                .andExpect(jsonPath("$.revalidated").value(true));
    }

    @Test
    void sightingsOfUnknownOrMalformedTokenAreNotFound() throws Exception {
        mvc.perform(get(SIGHTINGS).param("token", "AAAAAAAAAAAAAAAAAAAAAA").header("Host", "lab.localhost"))
                .andExpect(status().isNotFound());
        mvc.perform(get(SIGHTINGS).param("token", "<script>").header("Host", "lab.localhost"))
                .andExpect(status().isNotFound());
        mvc.perform(get(SIGHTINGS).header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void deleteClearsTheCacheAndAlwaysSucceeds() throws Exception {
        String token = tokenOf(firstValidator());
        mvc.perform(delete(SIGHTINGS).param("token", token).header("Host", "lab.localhost"))
                .andExpect(status().isNoContent())
                .andExpect(header().string("Clear-Site-Data", "\"cache\""));
        mvc.perform(get(SIGHTINGS).param("token", token).header("Host", "lab.localhost"))
                .andExpect(status().isNotFound());
        mvc.perform(delete(SIGHTINGS).param("token", "nope").header("Host", "lab.localhost"))
                .andExpect(status().isNoContent());
        mvc.perform(delete(SIGHTINGS).header("Host", "lab.localhost")).andExpect(status().isNoContent());
    }

    @Test
    void notReachableOnTheTrackerHost() throws Exception {
        mvc.perform(get(RESOURCE).header("Host", "tracker.localhost")).andExpect(status().isNotFound());
    }
}
