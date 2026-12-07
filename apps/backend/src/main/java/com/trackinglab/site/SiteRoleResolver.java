package com.trackinglab.site;

import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
class SiteRoleResolver {

    private final Map<String, SiteRole> rolesByHost;

    SiteRoleResolver(SitesProperties sites) {
        this.rolesByHost = Map.of(
                normalize(sites.lab()), SiteRole.LAB,
                normalize(sites.news()), SiteRole.NEWS,
                normalize(sites.shop()), SiteRole.SHOP,
                normalize(sites.tracker()), SiteRole.TRACKER);
    }

    Optional<SiteRole> resolve(String hostHeader) {
        if (hostHeader == null || hostHeader.isBlank()) {
            return Optional.empty();
        }
        return Optional.ofNullable(rolesByHost.get(normalize(hostHeader)));
    }

    private static String normalize(String host) {
        String trimmed = host.trim().toLowerCase(Locale.ROOT);
        int port = trimmed.lastIndexOf(':');
        return port >= 0 ? trimmed.substring(0, port) : trimmed;
    }
}
