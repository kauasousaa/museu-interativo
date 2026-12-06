package br.senai.fatesg.museusoftware.interacao.mapper;

import br.senai.fatesg.museusoftware.interacao.dto.InteracaoResponse;
import br.senai.fatesg.museusoftware.interacao.model.Interacao;

public final class InteracaoMapper {

	private InteracaoMapper() {
	}

	public static InteracaoResponse paraResposta(Interacao interacao) {
		return new InteracaoResponse(interacao.getId(), interacao.getOcorridoEm(), interacao.getTipoEvento(),
				interacao.getEixo(), interacao.getTela(), interacao.getDetalhe(), interacao.getResposta(),
				interacao.getAcertou(), interacao.getPontos());
	}
}
