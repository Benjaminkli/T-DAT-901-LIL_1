package com.epitech.cryptoviz_backend.configuration.database;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import liquibase.database.DatabaseConnection;
import liquibase.database.DatabaseFactory;
import liquibase.exception.DatabaseException;
import liquibase.ext.mongodb.database.MongoLiquibaseDatabase;
import lombok.NonNull;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.data.mongodb.config.AbstractMongoClientConfiguration;

@Configuration
@Profile("!test")
public class MongoConfig extends AbstractMongoClientConfiguration {

    @Value("${spring.data.mongodb.uri}")
    private String uri;

    @Value("${spring.data.mongodb.database}")
    private String database;

    @Bean
    @NonNull
    public MongoClient mongoClient() {
        return MongoClients.create(uri);
    }

    @Override
    protected String getDatabaseName() {
        return database;
    }

    @Bean
    public MongoLiquibaseDatabase mongoLiquibaseDatabase() throws DatabaseException {
        DatabaseConnection connection = DatabaseFactory.getInstance()
                .openConnection(uri, null, null, null, null);

        MongoLiquibaseDatabase database = new MongoLiquibaseDatabase();
        database.setConnection(connection);
        return database;
    }

    @Bean
    public MongoLiquibaseRunner mongoLiquibaseRunner(MongoLiquibaseDatabase database) {
        return new MongoLiquibaseRunner(database);
    }

}
