package com.trackinglab.publisher;

import com.trackinglab.site.SitePages;
import com.trackinglab.site.SiteRole;
import com.trackinglab.site.Sites;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

@Component
class PublisherPages {

    private static final MediaType HTML = new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8);
    private static final Map<SiteRole, String> FILES = Map.of(SiteRole.NEWS, "news", SiteRole.SHOP, "shop");

    private final Map<String, TripTechnique> techniques;
    private final TripLinks links;
    private final Sites sites;
    private final SitePages sitePages;
    private final String frame = SitePages.read("sites/publisher.html");

    PublisherPages(List<TripTechnique> techniques, TripLinks links, Sites sites, SitePages sitePages) {
        this.techniques = techniques.stream().collect(Collectors.toMap(TripTechnique::id, Function.identity()));
        this.links = links;
        this.sites = sites;
        this.sitePages = sitePages;
    }

    /** The page with the tracker on it exists only for a run that the lab started and still holds. */
    ResponseEntity<String> reply(SiteRole site, String technique, String runId, String language) {
        Optional<TripTechnique> live = Optional.ofNullable(technique)
                .map(techniques::get)
                .filter(found -> found.isLive(runId));
        return live.map(found -> answer(HttpStatus.OK, page(site, found.id(), runId, TripLinks.language(language))))
                .orElseGet(() -> answer(HttpStatus.NOT_FOUND, sitePages.explanation(site)));
    }

    private String page(SiteRole site, String technique, String runId, String language) {
        String embed = "<script src=\"" + sites.origin(SiteRole.TRACKER) + "/" + technique + ".js\"></script>";
        String next = site == SiteRole.NEWS
                ? links.shop(technique, runId, language)
                : links.lab(technique, runId, language);
        String body = SitePages.read("sites/" + FILES.get(site) + "." + language + ".html")
                .replace("{{siteName}}", HtmlUtils.htmlEscape(sitePages.siteName()))
                .replace("{{embedText}}", HtmlUtils.htmlEscape(embed))
                .replace("{{next}}", HtmlUtils.htmlEscape(next));
        return frame.replace("{{lang}}", language)
                .replace("{{siteName}}", HtmlUtils.htmlEscape(sitePages.siteName()))
                .replace("{{body}}", body.strip())
                .replace("{{embed}}", embed);
    }

    private static ResponseEntity<String> answer(HttpStatus status, String html) {
        return ResponseEntity.status(status)
                .contentType(HTML)
                .cacheControl(CacheControl.noStore())
                .body(html);
    }
}
