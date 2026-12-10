package com.emanuele.online_shop_backend.dto;

public class CheckoutItemDTO {
    private Long productId;
    private Integer quantity;

    public CheckoutItemDTO() {}

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
