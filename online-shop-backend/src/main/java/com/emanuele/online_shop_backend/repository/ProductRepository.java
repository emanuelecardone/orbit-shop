package com.emanuele.online_shop_backend.repository;

import com.emanuele.online_shop_backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findAllByOrderByIdAsc();
    List<Product> findByNameContainingIgnoreCaseOrderByIdAsc(String name);
}
