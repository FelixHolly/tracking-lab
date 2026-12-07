package com.trackinglab.site;

import jakarta.servlet.DispatcherType;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Arrays;
import org.springframework.http.HttpStatus;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

class SiteRoleInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (request.getDispatcherType() != DispatcherType.REQUEST) {
            return true;
        }
        if (isAllowed(handler, request.getAttribute(SiteRoleFilter.ROLE_ATTRIBUTE))) {
            return true;
        }
        response.setStatus(HttpStatus.NOT_FOUND.value());
        return false;
    }

    private static boolean isAllowed(Object handler, Object role) {
        if (!(handler instanceof HandlerMethod method)) {
            return false;
        }
        OnSite onSite = method.getBeanType().getAnnotation(OnSite.class);
        return onSite != null && Arrays.asList(onSite.value()).contains(role);
    }
}
