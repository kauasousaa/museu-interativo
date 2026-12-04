package br.senai.fatesg.museusoftware;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.channels.OverlappingFileLockException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.concurrent.TimeUnit;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MuseuSoftwareApplication {

	private static final int PORTA_FRONT = 5173;
	private static FileChannel reservaDoFront;

	public static void main(String[] args) {
		Process frontend = subirFrontend();
		Runtime.getRuntime().addShutdownHook(new Thread(() -> encerrar(frontend), "encerrar-front"));
		SpringApplication.run(MuseuSoftwareApplication.class, args);
	}

	private static Process subirFrontend() {
		if (portaOcupada(PORTA_FRONT)) {
			System.out.println("Front já está em http://localhost:" + PORTA_FRONT + "/");
			return null;
		}
		if (!reservarInicioDoFront()) {
			return null;
		}
		Path web = pastaWeb();
		if (web == null) {
			System.err.println("Pasta web não encontrada. A API sobe sem o front.");
			soltarReserva();
			return null;
		}
		try {
			if (!Files.isDirectory(web.resolve("node_modules"))) {
				System.out.println("Instalando as dependências do front...");
				Process instalacao = comando(web, "npm install").start();
				if (instalacao.waitFor() != 0) {
					System.err.println("npm install falhou. A API sobe sem o front.");
					soltarReserva();
					return null;
				}
			}
			System.out.println("Subindo o front em http://localhost:" + PORTA_FRONT + "/");
			return comando(web, "npm run dev").start();
		} catch (IOException | InterruptedException erro) {
			if (erro instanceof InterruptedException) {
				Thread.currentThread().interrupt();
			}
			soltarReserva();
			System.err.println("Não foi possível subir o front: " + erro.getMessage());
			return null;
		}
	}

	private static boolean reservarInicioDoFront() {
		try {
			Path arquivo = Path.of(System.getProperty("java.io.tmpdir"), "museu-software-front.lock");
			reservaDoFront = FileChannel.open(arquivo, StandardOpenOption.CREATE, StandardOpenOption.WRITE);
			FileLock trava = reservaDoFront.tryLock();
			if (trava == null) {
				soltarReserva();
				return false;
			}
			return true;
		} catch (OverlappingFileLockException jaReservado) {
			return false;
		} catch (IOException erro) {
			return true;
		}
	}

	private static void soltarReserva() {
		if (reservaDoFront == null) {
			return;
		}
		try {
			reservaDoFront.close();
		} catch (IOException fechando) {
			// a reserva já se solta quando o processo termina
		}
		reservaDoFront = null;
	}

	private static ProcessBuilder comando(Path web, String linha) {
		boolean windows = System.getProperty("os.name").toLowerCase().contains("win");
		ProcessBuilder builder = windows
				? new ProcessBuilder("cmd.exe", "/c", linha)
				: new ProcessBuilder("sh", "-c", linha);
		builder.directory(web.toFile());
		builder.inheritIO();
		return builder;
	}

	private static Path pastaWeb() {
		Path cursor = Path.of("").toAbsolutePath();
		for (int nivel = 0; nivel < 5 && cursor != null; nivel++) {
			Path web = cursor.resolve("web");
			if (Files.isRegularFile(web.resolve("package.json"))) {
				return web;
			}
			cursor = cursor.getParent();
		}
		return null;
	}

	private static boolean portaOcupada(int porta) {
		try (Socket socket = new Socket()) {
			socket.connect(new InetSocketAddress("127.0.0.1", porta), 400);
			return true;
		} catch (IOException livre) {
			return false;
		}
	}

	private static void encerrar(Process processo) {
		if (processo == null || !processo.isAlive()) {
			return;
		}
		processo.descendants().forEach(ProcessHandle::destroy);
		processo.destroy();
		try {
			if (!processo.waitFor(4, TimeUnit.SECONDS)) {
				processo.descendants().forEach(ProcessHandle::destroyForcibly);
				processo.destroyForcibly();
			}
		} catch (InterruptedException interrompido) {
			Thread.currentThread().interrupt();
			processo.destroyForcibly();
		}
	}

}
