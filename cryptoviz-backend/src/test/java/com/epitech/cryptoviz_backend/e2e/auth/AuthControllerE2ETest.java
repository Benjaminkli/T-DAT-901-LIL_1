package com.epitech.cryptoviz_backend.e2e.auth;

import com.epitech.cryptoviz_backend.document.UserDocument;
import com.epitech.cryptoviz_backend.repository.UserRepository;
import com.epitech.cryptoviz_backend.utils.TestDataLoader;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static com.epitech.cryptoviz_backend.utils.TestJwtUtils.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Auth Controller E2E Tests")
class AuthControllerE2ETest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private List<UserDocument> users;

    private Map<String, String> rawPasswords;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
        users = TestDataLoader.loadFromFile("users.json", UserDocument.class);
        rawPasswords = new HashMap<>();
        users.forEach(u -> {
            // keep raw password for login
            rawPasswords.put(u.getEmail(), u.getPassword());
            // encode password before saving
            u.setPassword(passwordEncoder.encode(u.getPassword()));
        });
        userRepository.saveAll(users);
        userRepository.saveAll(users);
    }

    @AfterEach
    void tearDown() {
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("POST /auth/login - active user should login and get JWT cookie")
    void activeUserShouldLoginAndGetCookie() throws Exception {
        UserDocument activeUser = users.stream().filter(UserDocument::isEnabled).findFirst().orElseThrow();

        String body = String.format("{\"email\":\"%s\",\"password\":\"%s\"}",
                activeUser.getEmail(), rawPasswords.get(activeUser.getEmail()));
        MvcResult result = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andDo(print())
                .andExpect(status().isOk())
                .andReturn();

        String setCookie = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        assertThat(setCookie).isNotNull();
        String token = extractTokenFromSetCookie(setCookie);
        assertThat(token).isNotBlank();
    }

    @Test
    @DisplayName("POST /auth/login - inactive user should fail login")
    void inactiveUserShouldNotLogin() throws Exception {
        UserDocument inactiveUser = users.stream().filter(u -> !u.isEnabled()).findFirst().orElseThrow();

        String body = String.format("{\"email\":\"%s\",\"password\":\"%s\"}",
                inactiveUser.getEmail(), rawPasswords.get(inactiveUser.getEmail()));
        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /articles - With valid JWT cookie should be authorized")
    void shouldAccessProtectedEndpointWithValidCookie() throws Exception {
        String token = loginAndGetToken(users.get(1)); // user actif
        mockMvc.perform(get("/articles")
                        .cookie(new Cookie("token", token))
                        .param("page", "0")
                        .param("size", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("GET /articles - Without cookie should be 401")
    void shouldReturn401WithoutCookie() throws Exception {
        mockMvc.perform(get("/articles")
                        .param("page", "0")
                        .param("size", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /articles - With expired JWT cookie should be 401 and message")
    void shouldReturn401WithExpiredToken() throws Exception {
        String expiredToken = buildExpiredToken(users.get(1).getEmail());
        MvcResult result = mockMvc.perform(get("/articles")
                        .cookie(new jakarta.servlet.http.Cookie("token", expiredToken))
                        .param("page", "0")
                        .param("size", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isUnauthorized())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        assertThat(responseBody).isNotBlank();
    }

    @Test
    @DisplayName("GET /articles - With invalid signature JWT cookie should be 401")
    void shouldReturn401WithInvalidSignatureToken() throws Exception {
        String validToken = loginAndGetToken(users.get(1));
        String invalidToken = tamperToken(validToken);
        mockMvc.perform(get("/articles")
                        .cookie(new Cookie("token", invalidToken))
                        .param("page", "0")
                        .param("size", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    private String loginAndGetToken(UserDocument user) throws Exception {
        String body = String.format("{\"email\":\"%s\",\"password\":\"%s\"}", user.getEmail(), rawPasswords.get(user.getEmail()));
        MvcResult result = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        String setCookie = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        return extractTokenFromSetCookie(setCookie);
    }
}