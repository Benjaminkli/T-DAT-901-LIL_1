package com.epitech.cryptoviz_backend.configuration;

import com.epitech.cryptoviz_backend.utils.JwtUtils;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String token = jwtUtils.getTokenFromCookie(request.getCookies());

        if (token != null) {
            try {
                if (jwtUtils.isTokenExpired(token)) {
                    log.warn("JWT token is expired");
                    filterChain.doFilter(request, response);
                    return;
                }

                String email = jwtUtils.extractAllClaims(token).getSubject();
                var userDetails = userDetailsService.loadUserByUsername(email);

                if (userDetails != null) {
                    if (!userDetails.isEnabled()) {
                        log.warn("User account is disabled: {}", email);
                        filterChain.doFilter(request, response);
                        return;
                    }

                    var authentication = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }

            } catch (Exception e) {
                log.error("Cannot set user authentication: {}", e.getMessage());
            }
        }

        filterChain.doFilter(request, response);
    }
}
