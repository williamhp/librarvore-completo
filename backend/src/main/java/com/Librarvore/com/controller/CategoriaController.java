package com.Librarvore.com.controller;

import com.Librarvore.com.model.Categoria;
import com.Librarvore.com.repository.CategoriaRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {
    private final CategoriaRepository categorias;
    public CategoriaController(CategoriaRepository categorias) { this.categorias = categorias; }
    @GetMapping public List<Categoria> listar() { return categorias.findAll(); }
}
