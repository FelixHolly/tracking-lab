package com.trackinglab.site;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class SiteRoleResolverTest {

    private final SiteRoleResolver resolver =
            new SiteRoleResolver(new SitesProperties("lab.localhost", "news.localhost", "shop.localhost", "tracker.localhost"));

    @Test
    void resolvesEachConfiguredHost() {
        assertThat(resolver.resolve("lab.localhost")).contains(SiteRole.LAB);
        assertThat(resolver.resolve("news.localhost")).contains(SiteRole.NEWS);
        assertThat(resolver.resolve("shop.localhost")).contains(SiteRole.SHOP);
        assertThat(resolver.resolve("tracker.localhost")).contains(SiteRole.TRACKER);
    }

    @Test
    void ignoresCaseAndPort() {
        assertThat(resolver.resolve("LAB.localhost:443")).contains(SiteRole.LAB);
    }

    @Test
    void unknownBlankAndNullAreEmpty() {
        assertThat(resolver.resolve("evil.example")).isEmpty();
        assertThat(resolver.resolve("")).isEmpty();
        assertThat(resolver.resolve(null)).isEmpty();
        assertThat(resolver.resolve("lab.localhost.evil.example")).isEmpty();
    }
}
