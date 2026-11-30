package br.edu.uninassau.saber50.controller;

import br.edu.uninassau.saber50.service.MediaService;
import java.nio.file.Path;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PublicMediaController {
    private final MediaService media;
    public PublicMediaController(MediaService media) { this.media = media; }

    @GetMapping("/media/{filename}")
    public ResponseEntity<Resource> serve(@PathVariable String filename) {
        Path file = media.resolvePublicImage(filename);
        String contentType = filename.endsWith(".png") ? "image/png" : "image/jpeg";
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .header("Cross-Origin-Resource-Policy", "same-site")
                .cacheControl(CacheControl.noCache())
                .body(new FileSystemResource(file));
    }
}
