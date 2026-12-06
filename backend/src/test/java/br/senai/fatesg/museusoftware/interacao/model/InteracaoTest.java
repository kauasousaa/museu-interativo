package br.senai.fatesg.museusoftware.interacao.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import br.senai.fatesg.museusoftware.jogador.model.Sessao;
import br.senai.fatesg.museusoftware.shared.model.EixoTematico;

class InteracaoTest {

	@Test
	void registraVisitaComDataTipoTelaEixoESessao() {
		Sessao sessao = new Sessao("Ada");

		Interacao interacao = Interacao.visita(sessao, TipoEvento.FASE_CONCLUIDA, "PRIMORDIOS", "Primórdios", null,
				true, 1);

		assertEquals(sessao, interacao.getSessao());
		assertEquals(TipoEvento.FASE_CONCLUIDA, interacao.getTipoEvento());
		assertEquals(EixoTematico.SOFTWARE, interacao.getEixo());
		assertEquals("PRIMORDIOS", interacao.getTela());
		assertEquals("Primórdios", interacao.getDetalhe());
		assertEquals(1, interacao.getPontos());
		assertNotNull(interacao.getOcorridoEm());
	}

	@Test
	void rejeitaVisitaIncompleta() {
		Sessao sessao = new Sessao("Ada");

		assertThrows(IllegalArgumentException.class,
				() -> Interacao.visita(sessao, TipoEvento.CONTEUDO_ABERTO, "FUNDACAO", "  ", null, null, null));
		assertThrows(IllegalArgumentException.class,
				() -> Interacao.visita(sessao, TipoEvento.DESAFIO_RESPONDIDO, "INTERNET", "Web", null, true, 0));
		assertThrows(IllegalArgumentException.class,
				() -> Interacao.visita(sessao, TipoEvento.FASE_CONCLUIDA, "EXPANSAO", null, null, true, -1));
		IllegalArgumentException semTela = assertThrows(IllegalArgumentException.class,
				() -> Interacao.visita(sessao, TipoEvento.PERIODO_ACESSADO, " ", null, null, null, null));
		assertTrue(semTela.getMessage().contains("tela") || semTela.getMessage().contains("fase"));
	}
}
