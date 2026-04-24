package com.epitech.cryptoviz_backend.utils;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class TestJwtUtils {

    public static String extractTokenFromSetCookie(String setCookie) {
        Pattern pattern = Pattern.compile("token=([^;]+)");
        Matcher matcher = pattern.matcher(setCookie);
        if (matcher.find()) return matcher.group(1);
        return null;
    }

    public static String buildExpiredToken(String subject) {
        String jwtSecret = "o$AsLFDDi!QAd&?b8ygP&mo4GdTTgz#FN&yDH8SH";
        SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        return Jwts.builder()
                .subject(subject)
                .issuedAt(new Date(System.currentTimeMillis() - 10000))
                .expiration(new Date(System.currentTimeMillis() - 5000))
                .signWith(key)
                .compact();
    }

    public static String tamperToken(String token) {
        int lastDot = token.lastIndexOf('.') + 1;
        String headerPayload = token.substring(0, lastDot);
        String signature = token.substring(lastDot);
        if (signature.length() > 5) {
            signature = signature.substring(0, signature.length() - 1) + (signature.charAt(signature.length() - 1) == 'a' ? 'b' : 'a');
        } else {
            signature = signature + "a";
        }
        return headerPayload + signature;
    }
}
