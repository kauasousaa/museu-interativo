package br.senai.fatesg.museusoftware.interacao.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.senai.fatesg.museusoftware.interacao.dto.InteracaoResponse;
import br.senai.fatesg.museusoftware.interacao.dto.ProgressoResponse;
import br.senai.fatesg.museusoftware.interacao.dto.RegistrarInteracaoRequest;
import br.senai.fatesg.museusoftware.interacao.service.InteracaoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/sessoes/{codigo}")
public class InteracaoController {

	private final InteracaoService interacoes;

	public InteracaoController(InteracaoService interacoes) {
		this.interacoes = interacoes;
	}

	@PostMapping("/interacoes")
	public ResponseEntity<InteracaoResponse> registrar(@PathVariable String codigo,
			@Valid @RequestBody RegistrarInteracaoRequest requisicao) {
		return ResponseEntity.status(HttpStatus.CREATED).body(interacoes.registrar(codigo, requisicao));
	}

	@GetMapping("/interacoes")
	public List<InteracaoResponse> listar(@PathVariable String codigo) {
		return interacoes.listar(codigo);
	}

	@GetMapping("/progresso")
	public ProgressoResponse progresso(@PathVariable String codigo) {
		return interacoes.progresso(codigo);
	}
}
