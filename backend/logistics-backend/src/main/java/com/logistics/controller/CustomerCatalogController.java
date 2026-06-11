package com.logistics.controller;

import com.logistics.dto.CatalogResponse;
import com.logistics.service.CustomerCatalogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/customer/catalog")
@CrossOrigin("*")
public class CustomerCatalogController {

    @Autowired
    private CustomerCatalogService catalogService;

    @GetMapping
    public List<CatalogResponse> getCatalog() {
        return catalogService.getCustomerCatalog();
    }
}
