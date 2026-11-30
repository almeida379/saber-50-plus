package br.edu.uninassau.saber50.exception;

import org.springframework.http.HttpStatus;

public class AppException extends RuntimeException {
    private final HttpStatus status;
    private final String code;

    public AppException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }
    public HttpStatus getStatus() { return status; }
    public String getCode() { return code; }
    public static AppException notFound() { return new AppException(HttpStatus.NOT_FOUND, "NOT_FOUND", "O conteúdo solicitado não foi encontrado."); }
    public static AppException badRequest(String message) { return new AppException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", message); }
    public static AppException forbidden() { return new AppException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Você não tem permissão para esta ação."); }
    public static AppException conflict(String message) { return new AppException(HttpStatus.CONFLICT, "CONFLICT", message); }
}
