package com.logistics.service;

import com.logistics.entity.Product;
import com.logistics.exception.NotFoundException;
import com.logistics.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public Product createProduct(
            Product product
    ) {

        return productRepository.save(product);
    }

    public List<Product> getAllProducts() {

        return productRepository.findAll();
    }

    public Product getProductById(
            UUID id
    ) {

        return productRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Product not found"
                        ));
    }

    public Product getProductBySku(
            String sku
    ) {

        return productRepository.findBySku(sku)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Product not found"
                        ));
    }

    public Product updateProduct(
            UUID id,
            Product updatedProduct
    ) {

        Product product =
                getProductById(id);

        product.setName(
                updatedProduct.getName()
        );

        product.setSku(
                updatedProduct.getSku()
        );

        product.setBrand(
                updatedProduct.getBrand()
        );

        product.setCategory(
                updatedProduct.getCategory()
        );

        product.setPrice(
                updatedProduct.getPrice()
        );

        product.setWeight(
                updatedProduct.getWeight()
        );

        product.setLength(
                updatedProduct.getLength()
        );

        product.setWidth(
                updatedProduct.getWidth()
        );

        product.setHeight(
                updatedProduct.getHeight()
        );

        product.setFragile(
                updatedProduct.getFragile()
        );

        product.setActive(
                updatedProduct.getActive()
        );

        product.setDescription(
                updatedProduct.getDescription()
        );

        return productRepository.save(product);
    }

    public void deleteProduct(
            UUID id
    ) {

        productRepository.deleteById(id);
    }
}