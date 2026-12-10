package com.emanuele.online_shop_backend.controller;

import com.emanuele.online_shop_backend.dto.CheckoutItemDTO;
import com.emanuele.online_shop_backend.entity.Product;
import com.emanuele.online_shop_backend.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(originPatterns = {"http://localhost:4200", "https://*.vercel.app"})

public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts(@RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(productService.searchProducts(search));
        }
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(productService.getProductById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        product.setId(null);
        Product saved = productService.createProduct(product);
        return ResponseEntity.status(201).body(saved);
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody List<CheckoutItemDTO> items) {
        try {
            productService.processCheckout(items);
            return ResponseEntity.ok(Map.of("message", "Stock aggiornato con successo"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }


}
