package com.epitech.cryptoviz_backend;

import com.epitech.cryptoviz_backend.configuration.TestRedisConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@Import(TestRedisConfiguration.class)
class CryptovizBackendApplicationTests {

    @Test
    void contextLoads() {
    }

}
