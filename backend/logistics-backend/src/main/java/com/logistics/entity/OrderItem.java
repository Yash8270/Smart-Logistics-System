package com.logistics.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.UUID;
import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "order_id",
            nullable = false
    )
    @JsonBackReference
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "product_id",
            nullable = false
    )
    private Product product;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Double unitPrice;

    @Column(nullable = false)
    private Double subtotal;

    @Column(nullable = false)
    private Double totalWeight;

    @Column(name = "product_name")
    private String productName;

    @Column(name = "product_sku")
    private String productSku;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public OrderItem() {
    }

    @PrePersist
    public void prePersist() {

        createdAt = LocalDateTime.now();

        if (product != null) {

            productName = product.getName();
            productSku = product.getSku();

            if (unitPrice == null) {
                unitPrice = product.getPrice();
            }

            subtotal = unitPrice * quantity;

            totalWeight = product.getWeight() * quantity;
        }
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Order getOrder() {
        return order;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Double getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(Double unitPrice) {
        this.unitPrice = unitPrice;
    }

    public Double getSubtotal() {
        return subtotal;
    }

    public Double getTotalWeight() {
        return totalWeight;
    }

    public String getProductName() {
        return productName;
    }

    public String getProductSku() {
        return productSku;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setSubtotal(Double subtotal) {
    this.subtotal = subtotal;
}

public void setTotalWeight(Double totalWeight) {
    this.totalWeight = totalWeight;
}
}