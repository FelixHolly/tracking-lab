package com.trackinglab.requestdata;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.trackinglab.site.SiteTesting;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;

class RequestDataControllerTest {

    private static final String REQUEST_DATA = "/api/experiments/request-data";

    private final MockMvc mvc =
            SiteTesting.mockMvc(new RequestDataController(new RequestDataService(new NoLocationLookup())));

    @Test
    void echoesTheRequest() throws Exception {
        mvc.perform(get(REQUEST_DATA)
                        .header("Host", "lab.localhost")
                        .header("User-Agent", "ProbeBrowser/1.0")
                        .header("Accept-Language", "de-DE,de;q=0.9")
                        .header("Sec-GPC", "1")
                        .with(request -> {
                            request.setRemoteAddr("203.0.113.7");
                            return request;
                        }))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andExpect(jsonPath("$.ipAddress").value("203.0.113.7"))
                .andExpect(jsonPath("$.ipVersion").value("IPv4"))
                .andExpect(jsonPath("$.userAgent").value("ProbeBrowser/1.0"))
                .andExpect(jsonPath("$.acceptLanguage").value("de-DE,de;q=0.9"))
                .andExpect(jsonPath("$.globalPrivacyControl").value(true));
    }

    @Test
    void unknownFieldsAreAbsentFromTheJson() throws Exception {
        mvc.perform(get(REQUEST_DATA).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city").doesNotExist())
                .andExpect(jsonPath("$.countryCode").doesNotExist())
                .andExpect(jsonPath("$.network").doesNotExist())
                .andExpect(jsonPath("$.userAgent").value(""))
                .andExpect(jsonPath("$.globalPrivacyControl").value(false));
    }

    @Test
    void notReachableOnTheTrackerHost() throws Exception {
        mvc.perform(get(REQUEST_DATA).header("Host", "tracker.localhost")).andExpect(status().isNotFound());
    }
}
