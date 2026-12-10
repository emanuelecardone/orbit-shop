package com.emanuele.online_shop_backend.config;

import com.emanuele.online_shop_backend.entity.Product;
import com.emanuele.online_shop_backend.entity.User;
import com.emanuele.online_shop_backend.repository.ProductRepository;
import com.emanuele.online_shop_backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(ProductRepository productRepository, UserRepository userRepository) {
        return args -> {
            if (productRepository.count() == 0) {
                productRepository.saveAll(List.of(
                        new Product(
                                "Cuffie Wireless Noise Cancelling",
                                "Cuffie over-ear con cancellazione attiva del rumore e 30 ore di autonomia.",
                                149.99,
                                "Audio",
                                "https://unsplash.com",
                                15
                        ),
                        new Product(
                                "Tastiera Meccanica RGB",
                                "Tastiera meccanica compatta 75% con switch tattili e retroilluminazione.",
                                89.90,
                                "Periferiche",
                                "https://unsplash.com",
                                20
                        ),
                        new Product(
                                "Smartwatch Sport Pro",
                                "Orologio intelligente con GPS integrato e monitoraggio battito cardiaco.",
                                199.00,
                                "Wearable",
                                "https://unsplash.com",
                                10
                        ),
                        new Product(
                                "Zaino Tech Impermeabile",
                                "Zaino ergonomico con scomparto imbottito per laptop fino a 16 pollici.",
                                59.99,
                                "Accessori",
                                "https://unsplash.com",
                                25
                        ),
                        new Product(
                                "Mouse Ergonomico Wireless",
                                "Mouse ad alta precisione con sensore ottico fino a 4000 DPI.",
                                45.50,
                                "Periferiche",
                                "https://unsplash.com",
                                30
                        ),
                        new Product(
                                "Speaker Bluetooth Portatile",
                                "Altoparlante compatto con bassi potenti e certificazione IP67.",
                                74.90,
                                "Audio",
                                "https://unsplash.com",
                                18
                        )
                ));
            }

            if (!userRepository.existsByEmail("demo@shop.it")) {
                userRepository.save(new User("Utente Demo", "demo@shop.it", "123456"));
            }
        };
    }
}
