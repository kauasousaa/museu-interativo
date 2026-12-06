package br.senai.fatesg.museusoftware.interacao.dto;

import java.time.Instant;

import br.senai.fatesg.museusoftware.interacao.model.TipoEvento;
import br.senai.fatesg.museusoftware.shared.model.EixoTematico;

public record InteracaoResponse(
		Long id,
		Instant ocorridoEm,
		TipoEvento tipoEvento,
		EixoTematico eixo,
		String tela,
		String detalhe,
		String resposta,
		Boolean acertou,
		Integer pontos) {
}
