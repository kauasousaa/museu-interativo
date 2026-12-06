package br.senai.fatesg.museusoftware.interacao.dto;

import br.senai.fatesg.museusoftware.interacao.model.TipoEvento;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegistrarInteracaoRequest(
		@NotNull(message = "Informe o tipo de evento") TipoEvento tipoEvento,
		@NotBlank(message = "Informe a tela ou a fase") @Size(max = 80, message = "A tela deve ter no máximo 80 caracteres") String tela,
		@Size(max = 160, message = "O detalhe deve ter no máximo 160 caracteres") String detalhe,
		@Size(max = 500, message = "A resposta deve ter no máximo 500 caracteres") String resposta,
		Boolean acertou,
		@Min(value = 0, message = "Os pontos não podem ser negativos") Integer pontos) {
}
