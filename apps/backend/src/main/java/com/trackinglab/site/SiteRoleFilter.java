package com.trackinglab.site;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class SiteRoleFilter extends OncePerRequestFilter {

    static final String ROLE_ATTRIBUTE = "com.trackinglab.site.SiteRole";

    private final SiteRoleResolver resolver;

    SiteRoleFilter(SiteRoleResolver resolver) {
        this.resolver = resolver;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Optional<SiteRole> role = resolver.resolve(request.getHeader(HttpHeaders.HOST));
        if (role.isEmpty()) {
            response.setStatus(HttpStatus.MISDIRECTED_REQUEST.value());
            return;
        }
        request.setAttribute(ROLE_ATTRIBUTE, role.get());
        chain.doFilter(request, response);
    }
}
