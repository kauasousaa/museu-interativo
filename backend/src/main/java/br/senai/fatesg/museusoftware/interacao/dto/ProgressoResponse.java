package br.senai.fatesg.museusoftware.interacao.dto;

import java.util.List;

public record ProgressoResponse(List<String> fasesConcluidas, int moedasGanhas, boolean jornadaCompleta) {
}
