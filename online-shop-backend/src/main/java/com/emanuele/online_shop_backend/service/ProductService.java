package com.emanuele.online_shop_backend.service;

import com.emanuele.online_shop_backend.dto.CheckoutItemDTO;
import com.emanuele.online_shop_backend.entity.Product;
import com.emanuele.online_shop_backend.repository.ProductRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Prodotto non trovato con id: " + id));
    }

    public List<Product> getAllProducts() {
        return productRepository.findAllByOrderByIdAsc();
    }

    public List<Product> searchProducts(String query) {
        return productRepository.findByNameContainingIgnoreCaseOrderByIdAsc(query);
    }


    public Product createProduct(Product product) {
        return productRepository.save(product);
    }
    @Transactional
    public void processCheckout(List<CheckoutItemDTO> items) {
        for (CheckoutItemDTO item : items) {
            Product product = getProductById(item.getProductId());
            if (product.getStock() < item.getQuantity()) {
                throw new RuntimeException("Stock insufficiente per: " + product.getName());
            }
            product.setStock(product.getStock() - item.getQuantity());
            productRepository.save(product);
        }
    }



}
