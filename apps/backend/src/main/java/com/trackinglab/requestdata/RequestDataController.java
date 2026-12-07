package com.trackinglab.requestdata;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.LAB)
@RestController
@RequestMapping("/api/experiments/request-data")
class RequestDataController {

    private final RequestDataService service;

    RequestDataController(RequestDataService service) {
        this.service = service;
    }

    @GetMapping
    ResponseEntity<RequestData> requestData(
            HttpServletRequest request,
            @RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent,
            @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String acceptLanguage,
            @RequestHeader(value = "Sec-GPC", required = false) String secGpc) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(service.describe(request.getRemoteAddr(), userAgent, acceptLanguage, secGpc));
    }
}
