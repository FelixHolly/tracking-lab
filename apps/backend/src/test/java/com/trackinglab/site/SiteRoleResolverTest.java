package com.trackinglab.site;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class SiteRoleResolverTest {

    private final SiteRoleResolver resolver =
            new SiteRoleResolver(new SitesProperties("lab.test", "news.test", "shop.test", "tracker.test"));

    @Test
    void resolvesEachConfiguredHost() {
        assertThat(resolver.resolve("lab.test")).contains(SiteRole.LAB);
        assertThat(resolver.resolve("news.test")).contains(SiteRole.NEWS);
        assertThat(resolver.resolve("shop.test")).contains(SiteRole.SHOP);
        assertThat(resolver.resolve("tracker.test")).contains(SiteRole.TRACKER);
    }

    @Test
    void ignoresCaseAndPort() {
        assertThat(resolver.resolve("LAB.test:443")).contains(SiteRole.LAB);
    }

    @Test
    void unknownBlankAndNullAreEmpty() {
        assertThat(resolver.resolve("evil.example")).isEmpty();
        assertThat(resolver.resolve("")).isEmpty();
        assertThat(resolver.resolve(null)).isEmpty();
        assertThat(resolver.resolve("lab.test.evil.example")).isEmpty();
    }
}
