package br.senai.fatesg.museusoftware.interacao.service;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.museusoftware.historia.model.CodigoPeriodo;
import br.senai.fatesg.museusoftware.interacao.dto.InteracaoResponse;
import br.senai.fatesg.museusoftware.interacao.dto.ProgressoResponse;
import br.senai.fatesg.museusoftware.interacao.dto.RegistrarInteracaoRequest;
import br.senai.fatesg.museusoftware.interacao.mapper.InteracaoMapper;
import br.senai.fatesg.museusoftware.interacao.model.Interacao;
import br.senai.fatesg.museusoftware.interacao.model.TipoEvento;
import br.senai.fatesg.museusoftware.interacao.repository.InteracaoRepository;
import br.senai.fatesg.museusoftware.jogador.exception.SessaoNaoEncontradaException;
import br.senai.fatesg.museusoftware.jogador.model.Sessao;
import br.senai.fatesg.museusoftware.jogador.repository.SessaoRepository;

@Service
public class InteracaoService {

	private static final Set<String> FASES = Arrays.stream(CodigoPeriodo.values()).map(Enum::name)
			.collect(Collectors.toUnmodifiableSet());

	private final SessaoRepository sessoes;
	private final InteracaoRepository interacoes;

	public InteracaoService(SessaoRepository sessoes, InteracaoRepository interacoes) {
		this.sessoes = sessoes;
		this.interacoes = interacoes;
	}

	@Transactional
	public InteracaoResponse registrar(String codigo, RegistrarInteracaoRequest requisicao) {
		Sessao sessao = exigirSessao(codigo);
		Interacao interacao = Interacao.visita(sessao, requisicao.tipoEvento(), requisicao.tela(), requisicao.detalhe(),
				requisicao.resposta(), requisicao.acertou(), requisicao.pontos());
		interacao = interacoes.save(interacao);
		sessao.registrarAtividade();
		return InteracaoMapper.paraResposta(interacao);
	}

	@Transactional(readOnly = true)
	public List<InteracaoResponse> listar(String codigo) {
		Sessao sessao = exigirSessao(codigo);
		return interacoes.findBySessaoOrderByOcorridoEmAsc(sessao).stream().map(InteracaoMapper::paraResposta).toList();
	}

	@Transactional(readOnly = true)
	public ProgressoResponse progresso(String codigo) {
		Sessao sessao = exigirSessao(codigo);
		List<String> fases = interacoes.findBySessaoOrderByOcorridoEmAsc(sessao).stream()
				.filter(interacao -> interacao.getTipoEvento() == TipoEvento.FASE_CONCLUIDA)
				.map(Interacao::getTela)
				.filter(FASES::contains)
				.distinct()
				.toList();
		return new ProgressoResponse(fases, fases.size(), fases.size() == FASES.size());
	}

	private Sessao exigirSessao(String codigo) {
		return sessoes.findByCodigo(codigo).orElseThrow(SessaoNaoEncontradaException::new);
	}
}
