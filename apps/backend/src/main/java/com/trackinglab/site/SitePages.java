package com.trackinglab.site;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

@Component
public class SitePages {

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

    private final String siteName;
    private final Map<SiteRole, String> pages;

    SitePages(Sites sites, SiteNameProperties name) {
        this.siteName = name.siteName();
        String template = read("sites/demo-site.html")
                .replace("{{siteName}}", HtmlUtils.htmlEscape(siteName))
                .replace("{{labUrl}}", HtmlUtils.htmlEscape(sites.origin(SiteRole.LAB)));
        this.pages = Map.of(
                SiteRole.TRACKER, fill(template, SiteRole.TRACKER),
                SiteRole.NEWS, fill(template, SiteRole.NEWS),
                SiteRole.SHOP, fill(template, SiteRole.SHOP));
    }

    public String siteName() {
        return siteName;
    }

    public String explanation(SiteRole role) {
        return pages.get(role);
    }

    public static String read(String classpathFile) {
        try (InputStream in = new ClassPathResource(classpathFile).getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String fill(String template, SiteRole role) {
        RoleText text = ROLE_TEXTS.get(role);
        return template.replace("{{roleEn}}", text.english()).replace("{{roleDe}}", text.german());
    }
}
