package com.logistics.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Autowired
    private JwtFilter jwtFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config
    ) throws Exception {

        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

        .requestMatchers(
                "/api/auth/**"
        ).permitAll()

        // Analytics
        .requestMatchers(
                "/api/analytics/**"
        ).hasAuthority("ADMIN")

        // Product Management
        .requestMatchers(
                "/api/products/**"
        ).hasAnyAuthority(
                "ADMIN"
        )

        // Warehouse Management
        .requestMatchers(
                "/api/warehouses/**"
        ).hasAnyAuthority(
                "ADMIN"
        )

        // Inventory
        .requestMatchers(
                "/api/inventory/**"
        ).hasAnyAuthority(
                "ADMIN"
        )

        // Driver APIs
        .requestMatchers(
                "/api/drivers/**"
        ).hasAnyAuthority(
                "ADMIN",
                "DRIVER"
        )

        // Delivery APIs
        .requestMatchers(
                "/api/deliveries/**"
        ).hasAnyAuthority(
                "ADMIN",
                "DRIVER"
        )

        // Orders
        .requestMatchers(
                "/api/orders/**"
        ).hasAnyAuthority(
                "ADMIN",
                "CUSTOMER"
        )

        .requestMatchers(
        "/swagger-ui/**",
        "/v3/api-docs/**",
        "/swagger-ui.html"
).permitAll()

        .anyRequest()
        .authenticated()
)

                .addFilterBefore(
                        jwtFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}