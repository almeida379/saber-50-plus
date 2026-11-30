package br.edu.uninassau.saber50.service;

import br.edu.uninassau.saber50.exception.AppException;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MediaService {
    private static final long MAX_BYTES = 1_200_000;
    private static final long MAX_PIXELS = 12_000_000;
    private final Path mediaDirectory;

    public MediaService(@Value("${app.media.directory}") String mediaDirectory) {
        this.mediaDirectory = Path.of(mediaDirectory).toAbsolutePath().normalize();
    }

    public String storeImage(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > MAX_BYTES) throw AppException.badRequest("A imagem precisa ter até 1,2 MB.");
        String contentType = file.getContentType();
        if (!"image/jpeg".equalsIgnoreCase(contentType) && !"image/png".equalsIgnoreCase(contentType)) {
            throw AppException.badRequest("Envie uma imagem JPG ou PNG.");
        }
        try (ImageInputStream input = ImageIO.createImageInputStream(file.getInputStream())) {
            if (input == null) throw AppException.badRequest("O arquivo de imagem não é válido.");
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw AppException.badRequest("O arquivo de imagem não é válido.");
            ImageReader reader = readers.next();
            try {
                reader.setInput(input, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || (long) width * height > MAX_PIXELS) {
                    throw AppException.badRequest("A imagem excede as dimensões permitidas.");
                }
                String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                if ((contentType.equalsIgnoreCase("image/png") && !format.equals("png"))
                        || (contentType.equalsIgnoreCase("image/jpeg") && !format.equals("jpeg") && !format.equals("jpg"))) {
                    throw AppException.badRequest("O conteúdo do arquivo não corresponde ao formato informado.");
                }
                BufferedImage image = reader.read(0);
                String extension = format.equals("png") ? ".png" : ".jpg";
                String outputFormat = extension.equals(".png") ? "png" : "jpeg";
                ByteArrayOutputStream normalized = new ByteArrayOutputStream();
                if (!ImageIO.write(image, outputFormat, normalized)) throw AppException.badRequest("Não foi possível processar esta imagem.");
                Files.createDirectories(mediaDirectory);
                String filename = UUID.randomUUID() + extension;
                Path target = mediaDirectory.resolve(filename).normalize();
                if (!target.getParent().equals(mediaDirectory)) throw AppException.badRequest("O nome do arquivo não é válido.");
                Files.write(target, normalized.toByteArray(), StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
                return "/media/" + filename;
            } finally {
                reader.dispose();
            }
        } catch (AppException exception) {
            throw exception;
        } catch (IOException | RuntimeException exception) {
            throw AppException.badRequest("Não foi possível processar esta imagem.");
        }
    }

    public Path resolvePublicImage(String filename) {
        if (!StringUtils.hasText(filename) || !filename.matches("[a-f0-9-]{36}\\.(png|jpg)")) throw AppException.notFound();
        Path resolved = mediaDirectory.resolve(filename).normalize();
        if (!resolved.getParent().equals(mediaDirectory) || !Files.isRegularFile(resolved)) throw AppException.notFound();
        return resolved;
    }
}
