package com.trackinglab.firstpartystorage;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import com.trackinglab.store.ExpiringStoreFactory;
import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.LAB)
@RestController
@RequestMapping(FirstPartyStorageController.PATH)
class FirstPartyStorageController {

    static final String PATH = "/api/experiments/first-party-storage";
    private static final String COOKIE = "visitor";

    private final FirstPartyStorageService service;
    private final Duration lifetime;

    FirstPartyStorageController(FirstPartyStorageService service, ExpiringStoreFactory stores) {
        this.service = service;
        this.lifetime = stores.lifetime();
    }

    @PostMapping("/visits")
    ResponseEntity<VisitAnswer> visit(@CookieValue(name = COOKIE, required = false) String presented) {
        StorageVisit visit = service.visit(presented);
        String setCookie = cookie(visit.cookieId(), lifetime).toString();
        ResponseEntity.BodyBuilder response = ResponseEntity.ok().cacheControl(CacheControl.noStore());
        // Issued once and never renewed, so the cookie ends together with the server's record.
        if (!visit.cookieSent()) {
            response.header(HttpHeaders.SET_COOKIE, setCookie);
        }
        return response.body(new VisitAnswer(visit.cookieId(), visit.visits(), visit.cookieSent(), setCookie));
    }

    @DeleteMapping("/visits")
    ResponseEntity<Void> forget(@CookieValue(name = COOKIE, required = false) String presented) {
        service.forget(presented);
        return ResponseEntity.noContent()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString())
                .build();
    }

    private static ResponseCookie cookie(String value, Duration maxAge) {
        return ResponseCookie.from(COOKIE, value)
                .maxAge(maxAge)
                .path(PATH)
                .secure(true)
                .httpOnly(true)
                .sameSite("Strict")
                .build();
    }
}
