package com.emanuele.online_shop_backend.controller;

import com.emanuele.online_shop_backend.entity.Product;
import com.emanuele.online_shop_backend.service.ProductService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(originPatterns = {"http://localhost:4200", "https://*.vercel.app"})
public class AiController {

    @Value("${groq.api.key:}")
    private String groqApiKey;

    private final ProductService productService;
    private final RestClient restClient = RestClient.create();

    public AiController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, Object> payload) {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            return ResponseEntity.status(503).body(Map.of("message", "API key non configurata"));
        }

        try {
            List<Product> products = productService.getAllProducts();
            String catalog = products.stream()
                    .map(p -> String.format("ID %d: %s | %s | €%.2f | stock %d",
                            p.getId(), p.getName(), p.getCategory(), p.getPrice(), p.getStock()))
                    .collect(Collectors.joining("\n"));

            boolean english = "en".equalsIgnoreCase(String.valueOf(payload.getOrDefault("language", "it")));
            String systemContext = english
                    ? "You are Orbit Assistant, the virtual assistant for Orbit Shop, an electronics store. " +
                            "Always respond naturally, helpfully, and concisely in English. " +
                            "Store rules: browse freely without signing in; sign-in is required only to add items to the cart or sell products. " +
                            "Demo account: demo@shop.it / 123456. " +
                            "Stripe checkout is simulated in test mode: card 4242 4242 4242 4242, a future expiry (e.g. 12/28), CVC 123; declined card: 4000 0000 0000 0002.\n\n"
                    : "Sei Orbit Assistant, l'assistente virtuale dello shop di elettronica Orbit Shop. " +
                            "Rispondi sempre in italiano in modo naturale, utile e conciso. " +
                            "Regole del sito: esplorazione libera senza login; login obbligatorio solo per aggiungere al carrello o vendere prodotti. " +
                            "Account demo: demo@shop.it / 123456. " +
                            "Checkout simulato Stripe test: carta 4242 4242 4242 4242, scadenza futura (es. 12/28), CVC 123; carta rifiutata: 4000 0000 0000 0002.\n\n";
            systemContext += english
                    ? "CURRENT DATABASE CATALOG:\n" + catalog
                    : "CATALOGO ATTUALE NEL DATABASE:\n" + catalog;

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemContext));

            @SuppressWarnings("unchecked")
            List<Map<String, String>> userHistory = (List<Map<String, String>>) payload.get("messages");
            if (userHistory != null) {
                messages.addAll(userHistory);
            }

            Map<String, Object> body = Map.of(
                    "model", "openai/gpt-oss-120b",
                    "messages", messages
            );

            String groqUrl = "https://api.groq.com/openai/v1/chat/completions";

            Map<?, ?> response = restClient.post()
                    .uri(groqUrl)
                    .header("Authorization", "Bearer " + groqApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
            @SuppressWarnings("unchecked")
            Map<String, String> messageObj = (Map<String, String>) choices.get(0).get("message");

            return ResponseEntity.ok(Map.of("reply", messageObj.get("content")));
        } catch (Exception e) {
            return ResponseEntity.status(502).body(Map.of("message", "Errore AI: " + e.getMessage()));
        }
    }
}
