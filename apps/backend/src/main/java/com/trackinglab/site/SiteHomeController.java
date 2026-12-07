package com.trackinglab.site;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.HtmlUtils;

@OnSite({SiteRole.NEWS, SiteRole.SHOP, SiteRole.TRACKER})
@RestController
class SiteHomeController {

    private static final MediaType HTML = new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8);

    private record RoleText(String english, String german) {}

    private static final Map<SiteRole, RoleText> ROLE_TEXTS = Map.of(
            SiteRole.TRACKER,
                    new RoleText(
                            "In the experiments it plays the tracker: the third party that other sites embed."
                                    + " It does nothing for requests that were not started in the lab.",
                            "In den Experimenten spielt sie den Tracker: den Dritten, den andere Websites einbinden."
                                    + " Für Anfragen, die nicht im Labor gestartet wurden, tut sie nichts."),
            SiteRole.NEWS,
                    new RoleText(
                            "In the experiments it plays a news site that embeds a tracker.",
                            "In den Experimenten spielt sie eine Nachrichtenseite, die einen Tracker einbindet."),
            SiteRole.SHOP,
                    new RoleText(
                            "In the experiments it plays a shop that embeds a tracker.",
                            "In den Experimenten spielt sie einen Shop, der einen Tracker einbindet."));

    private final Map<SiteRole, String> pages;

    SiteHomeController(SitesProperties sites, SiteNameProperties name) {
        String template = readTemplate()
                .replace("{{siteName}}", HtmlUtils.htmlEscape(name.siteName()))
                .replace("{{labUrl}}", HtmlUtils.htmlEscape("https://" + sites.lab()));
        this.pages = Map.of(
                SiteRole.TRACKER, fill(template, SiteRole.TRACKER),
                SiteRole.NEWS, fill(template, SiteRole.NEWS),
                SiteRole.SHOP, fill(template, SiteRole.SHOP));
    }

    @GetMapping("/")
    ResponseEntity<String> home(@RequestAttribute(SiteRoleFilter.ROLE_ATTRIBUTE) SiteRole role) {
        return ResponseEntity.ok()
                .contentType(HTML)
                .cacheControl(CacheControl.noStore())
                .body(pages.get(role));
    }

    private static String fill(String template, SiteRole role) {
        RoleText text = ROLE_TEXTS.get(role);
        return template.replace("{{roleEn}}", text.english()).replace("{{roleDe}}", text.german());
    }

    private static String readTemplate() {
        try (InputStream in = new ClassPathResource("sites/demo-site.html").getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
