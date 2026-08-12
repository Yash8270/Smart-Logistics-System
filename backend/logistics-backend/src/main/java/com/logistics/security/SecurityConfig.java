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
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;

@Configuration
public class SecurityConfig {

    @Value("${cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
    private List<String> allowedOrigins;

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
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

        .requestMatchers(
                "/api/auth/**",
                "/tracking/**"
        ).permitAll()

        // Analytics & Routes
        .requestMatchers(
                "/api/analytics/customer/**"
        ).hasAuthority("CUSTOMER")

        .requestMatchers(
                "/api/analytics/driver/**"
        ).hasAuthority("DRIVER")

        .requestMatchers(
                "/api/analytics/**",
                "/api/routes/**"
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
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "X-Requested-With", "Accept", "Origin", "Access-Control-Request-Method", "Access-Control-Request-Headers"));
        configuration.setExposedHeaders(Arrays.asList("Access-Control-Allow-Origin", "Access-Control-Allow-Credentials"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}