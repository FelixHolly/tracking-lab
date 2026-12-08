package com.trackinglab.site;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
public class Sites {

    private final Map<SiteRole, String> hosts;
    private final SiteRoleResolver resolver;

    Sites(SitesProperties properties, SiteRoleResolver resolver) {
        this.hosts = Map.of(
                SiteRole.LAB, properties.lab(),
                SiteRole.NEWS, properties.news(),
                SiteRole.SHOP, properties.shop(),
                SiteRole.TRACKER, properties.tracker());
        this.resolver = resolver;
    }

    public String origin(SiteRole role) {
        return "https://" + hosts.get(role);
    }

    /** The site a request says it was sent from. Only an https address on one of our four names counts. */
    public Optional<SiteRole> roleOfReferrer(String referer) {
        if (referer == null) {
            return Optional.empty();
        }
        try {
            URI address = new URI(referer.trim());
            if (!"https".equalsIgnoreCase(address.getScheme()) || address.getHost() == null) {
                return Optional.empty();
            }
            return resolver.resolve(address.getHost());
        } catch (URISyntaxException e) {
            return Optional.empty();
        }
    }
}
