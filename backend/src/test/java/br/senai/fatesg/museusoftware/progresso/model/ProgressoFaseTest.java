package br.senai.fatesg.museusoftware.progresso.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

import br.senai.fatesg.museusoftware.historia.model.CodigoPeriodo;
import br.senai.fatesg.museusoftware.historia.model.Fase;
import br.senai.fatesg.museusoftware.historia.model.Periodo;
import br.senai.fatesg.museusoftware.jogador.model.Sessao;

class ProgressoFaseTest {

	@Test
	void iniciaEConcluiAFaseUmaUnicaVez() {
		Sessao sessao = new Sessao("Grace");
		Periodo periodo = new Periodo(CodigoPeriodo.FUNDACAO, "Fundação", "1950–1970", 2, "Linguagens e compiladores.");
		Fase fase = new Fase(2, "Fundação", periodo, "O software ganha nome.");
		ProgressoFase progresso = new ProgressoFase(sessao, fase);

		assertEquals(StatusProgresso.NAO_INICIADO, progresso.getStatus());
		progresso.iniciar();
		assertEquals(StatusProgresso.EM_ANDAMENTO, progresso.getStatus());

		progresso.concluir(10);

		assertEquals(StatusProgresso.CONCLUIDO, progresso.getStatus());
		assertEquals(10, progresso.getPontuacao());
		assertNotNull(progresso.getConcluidoEm());
		assertThrows(IllegalStateException.class, () -> progresso.concluir(5));
		assertThrows(IllegalStateException.class, progresso::iniciar);
	}

	@Test
	void rejeitaPontuacaoNegativa() {
		Sessao sessao = new Sessao("Grace");
		Periodo periodo = new Periodo(CodigoPeriodo.PRIMORDIOS, "Primórdios", "até 1950", 1, "O programa nasce.");
		Fase fase = new Fase(1, "Primórdios", periodo, "Cartões e memória.");
		ProgressoFase progresso = new ProgressoFase(sessao, fase);

		assertThrows(IllegalArgumentException.class, () -> progresso.concluir(-1));
		assertEquals(StatusProgresso.NAO_INICIADO, progresso.getStatus());
	}
}
