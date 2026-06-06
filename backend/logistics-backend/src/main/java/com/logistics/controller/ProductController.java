package com.logistics.controller;

import com.logistics.entity.Product;
import com.logistics.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
@CrossOrigin("*")
public class ProductController {

    @Autowired
    private ProductService productService;

    @PostMapping
    public Product createProduct(
            @RequestBody Product product
    ) {

        return productService.createProduct(
                product
        );
    }

    @GetMapping
    public List<Product> getAllProducts() {

        return productService.getAllProducts();
    }

    @GetMapping("/{id}")
    public Product getProductById(
            @PathVariable UUID id
    ) {

        return productService.getProductById(
                id
        );
    }

    @GetMapping("/sku/{sku}")
    public Product getProductBySku(
            @PathVariable String sku
    ) {

        return productService.getProductBySku(
                sku
        );
    }

    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable UUID id,
            @RequestBody Product product
    ) {

        return productService.updateProduct(
                id,
                product
        );
    }

    @DeleteMapping("/{id}")
    public String deleteProduct(
            @PathVariable UUID id
    ) {

        productService.deleteProduct(id);

        return "Product deleted successfully";
    }
}